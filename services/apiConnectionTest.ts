import { apiClient } from './apiClient';
import { config } from '../config';

// API连接状态类型
export interface ApiConnectionStatus {
  isConnected: boolean;
  statusCode?: number;
  responseTime?: number;
  error?: string;
  timestamp: Date;
}

// API健康检查结果
export interface ApiHealthCheckResult {
  overall: ApiConnectionStatus;
  endpoints: Record<string, ApiConnectionStatus>;
  details: {
    baseUrl: string;
    environment: string;
    version?: string;
    timestamp: Date;
  };
}

// API连接测试器类
export class ApiConnectionTester {
  private baseUrl: string;

  constructor() {
    this.baseUrl = config.apiBaseUrl;
  }

  // 测试基础连接
  async testBaseConnection(): Promise<ApiConnectionStatus> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      if (response.ok) {
        const data = await response.json();
        
        return {
          isConnected: true,
          statusCode: response.status,
          responseTime,
          timestamp: new Date(),
        };
      } else {
        return {
          isConnected: false,
          statusCode: response.status,
          responseTime,
          error: `HTTP ${response.status}: ${response.statusText}`,
          timestamp: new Date(),
        };
      }
    } catch (error) {
      const endTime = Date.now();
      
      return {
        isConnected: false,
        responseTime: endTime - startTime,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: new Date(),
      };
    }
  }

  // 测试API客户端连接
  async testApiClient(): Promise<ApiConnectionStatus> {
    // 在mock模式下，直接返回成功
    if (config.isMockMode) {
      return {
        isConnected: true,
        statusCode: 200,
        responseTime: 0,
        timestamp: new Date(),
      };
    }
    
    const startTime = Date.now();
    
    try {
      const response = await apiClient.get('/health');
      const endTime = Date.now();

      return {
        isConnected: response.success,
        statusCode: 200,
        responseTime: endTime - startTime,
        timestamp: new Date(),
      };
    } catch (error) {
      const endTime = Date.now();
      
      return {
        isConnected: false,
        responseTime: endTime - startTime,
        error: error instanceof Error ? error.message : 'API client error',
        timestamp: new Date(),
      };
    }
  }

  // 测试关键API端点
  async testKeyEndpoints(): Promise<Record<string, ApiConnectionStatus>> {
    const endpoints = [
      '/auth/login',
      '/dashboard/overview',
      '/properties',
      '/tenants',
      '/contracts',
      '/finance/stats',
      '/maintenance/tickets',
      '/iot/devices'
    ];

    const results: Record<string, ApiConnectionStatus> = {};

    for (const endpoint of endpoints) {
      const startTime = Date.now();
      
      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const endTime = Date.now();

        results[endpoint] = {
          isConnected: response.ok,
          statusCode: response.status,
          responseTime: endTime - startTime,
          timestamp: new Date(),
        };
      } catch (error) {
        const endTime = Date.now();
        
        results[endpoint] = {
          isConnected: false,
          responseTime: endTime - startTime,
          error: error instanceof Error ? error.message : 'Connection failed',
          timestamp: new Date(),
        };
      }
    }

    return results;
  }

  // 完整的健康检查
  async performHealthCheck(): Promise<ApiHealthCheckResult> {
    // 在mock模式下，只测试基础连接，不测试具体API端点
    if (config.isMockMode) {
      const baseConnection = await this.testBaseConnection();
      
      return {
        overall: {
          isConnected: true,
          statusCode: 200,
          responseTime: baseConnection.responseTime,
          timestamp: new Date(),
        },
        endpoints: {},
        details: {
          baseUrl: this.baseUrl,
          environment: process.env.NODE_ENV || 'development',
          timestamp: new Date(),
        },
      };
    }

    const [baseConnection, apiClientTest, endpoints] = await Promise.all([
      this.testBaseConnection(),
      this.testApiClient(),
      this.testKeyEndpoints(),
    ]);

    const overallStatus = baseConnection.isConnected && apiClientTest.isConnected;

    return {
      overall: {
        isConnected: overallStatus,
        statusCode: baseConnection.statusCode,
        responseTime: baseConnection.responseTime,
        timestamp: new Date(),
      },
      endpoints,
      details: {
        baseUrl: this.baseUrl,
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date(),
      },
    };
  }

  // 持续监控API连接状态
  async startMonitoring(interval: number = 30000): Promise<NodeJS.Timeout> {
    console.log(`Starting API monitoring with ${interval}ms interval...`);
    
    const monitor = async () => {
      const healthCheck = await this.performHealthCheck();
      
      if (!healthCheck.overall.isConnected) {
        console.warn('API connection lost!', {
          timestamp: healthCheck.overall.timestamp,
          error: healthCheck.overall.error,
        });
      }

      // 记录监控状态（可选）
      this.logMonitoringStatus(healthCheck);
    };

    // 立即执行一次
    await monitor();

    // 设置定时监控
    return setInterval(monitor, interval);
  }

  // 记录监控状态
  private logMonitoringStatus(healthCheck: ApiHealthCheckResult): void {
    const { overall, endpoints, details } = healthCheck;
    
    const connectedEndpoints = Object.entries(endpoints)
      .filter(([, status]) => status.isConnected)
      .length;

    const totalEndpoints = Object.keys(endpoints).length;

    console.info(`API Health Check - ${details.timestamp.toISOString()}`, {
      overall: overall.isConnected ? '✅ Connected' : '❌ Disconnected',
      responseTime: `${overall.responseTime}ms`,
      endpoints: `${connectedEndpoints}/${totalEndpoints} endpoints connected`,
      environment: details.environment,
    });
  }
}

// 创建单例实例
export const apiConnectionTester = new ApiConnectionTester();

// 导出工具函数
export const testApiConnection = async (): Promise<ApiHealthCheckResult> => {
  return apiConnectionTester.performHealthCheck();
};

export const startApiMonitoring = async (interval?: number): Promise<NodeJS.Timeout> => {
  return apiConnectionTester.startMonitoring(interval);
};

export const stopApiMonitoring = (intervalId: NodeJS.Timeout): void => {
  clearInterval(intervalId);
  console.log('API monitoring stopped');
};