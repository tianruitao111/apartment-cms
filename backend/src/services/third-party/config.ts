/**
 * 第三方服务通用配置
 */

/**
 * 服务环境类型
 */
export enum ServiceEnvironment {
  DEV = 'development',
  TEST = 'test',
  PROD = 'production',
}

/**
 * 服务状态枚举
 */
export enum ServiceStatus {
  READY = 'ready',
  INITIALIZING = 'initializing',
  ERROR = 'error',
  DISABLED = 'disabled',
}

/**
 * 第三方服务基础配置接口
 */
export interface BaseServiceConfig {
  enabled: boolean;
  timeout?: number;
  retryCount?: number;
  env: ServiceEnvironment;
}

/**
 * 第三方服务通用配置
 */
export const thirdPartyConfig = {
  // 服务环境
  env: (process.env.NODE_ENV as ServiceEnvironment) || ServiceEnvironment.DEV,
  
  // 通用请求配置
  request: {
    timeout: Number(process.env.THIRD_PARTY_TIMEOUT) || 10000,
    retryCount: Number(process.env.THIRD_PARTY_RETRY_COUNT) || 3,
    retryDelay: Number(process.env.THIRD_PARTY_RETRY_DELAY) || 1000,
  },
  
  // 错误日志配置
  error: {
    logLevel: process.env.THIRD_PARTY_LOG_LEVEL || 'error',
    logToFile: process.env.THIRD_PARTY_LOG_TO_FILE === 'true',
  },
  
  // 服务监控配置
  monitoring: {
    enabled: process.env.THIRD_PARTY_MONITORING_ENABLED === 'true',
    metricsPort: Number(process.env.THIRD_PARTY_METRICS_PORT) || 8081,
  },
};

/**
 * 获取当前服务环境
 */
export const getCurrentEnvironment = (): ServiceEnvironment => {
  return thirdPartyConfig.env;
};

/**
 * 判断是否为开发环境
 */
export const isDevelopment = (): boolean => {
  return thirdPartyConfig.env === ServiceEnvironment.DEV;
};

/**
 * 判断是否为生产环境
 */
export const isProduction = (): boolean => {
  return thirdPartyConfig.env === ServiceEnvironment.PROD;
};
