
export const config = {
  // 使用Mock数据
  isMockMode: true,
  
  // API端点配置
  apiBaseUrl: process.env.REACT_APP_API_URL || 'http://localhost:3007/api/v1',
  
  // 外部服务默认配置
  defaults: {
    city: '北京',
    currency: 'CNY',
    timezone: 'Asia/Shanghai',
    apiTimeout: 30000, // 30秒超时
    retryAttempts: 3 // 重试次数
  },

  // 功能开关
  features: {
    enableWeChatLogin: true,
    enableIoT: true,
    enableRealApi: true,
    enableAuthentication: true,
    enableFileUpload: true
  },

  // API配置
  apiConfig: {
    timeout: 30000,
    retryDelay: 1000,
    maxRetries: 3,
    baseHeaders: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }
};
