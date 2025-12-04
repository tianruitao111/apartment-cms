// utils/request.ts
import { App } from '../app';

// 定义请求选项接口
interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  data?: any;
  header?: any;
  loading?: boolean;
  skipRetry?: boolean;
}

// 定义响应数据接口
interface ResponseData<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errorCode?: number;
}

// 全局请求配置
const DEFAULT_OPTIONS: Partial<RequestOptions> = {
  method: 'GET',
  header: {
    'content-type': 'application/json'
  },
  loading: true
};

// 请求失败重试次数
const MAX_RETRY_COUNT = 1;

/**
 * 统一网络请求方法
 */
export const request = async <T = any>(options: RequestOptions): Promise<ResponseData<T>> => {
  const app = getApp() as any;
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  const { url, method, data, header, loading, skipRetry } = mergedOptions;
  
  // 显示加载提示
  if (loading) {
    wx.showLoading({
      title: '加载中...',
      mask: true
    });
  }
  
  // 构建完整请求URL
  const fullUrl = url.startsWith('http') ? url : `${app.globalData.baseUrl}${url}`;
  
  // 添加认证token
  const requestHeader = {
    ...header,
    'Authorization': header?.['Authorization'] || (app.globalData.token ? `Bearer ${app.globalData.token}` : '')
  };
  
  // 重试计数器
  let retryCount = 0;
  // 如果设置了跳过重试，则不进行重试
  const maxRetryCount = skipRetry ? 0 : MAX_RETRY_COUNT;
  
  // 发送请求（支持重试）
  const sendRequest = async (): Promise<ResponseData<T>> => {
    try {
      const response = await new Promise<{ statusCode: number; data: any }>((resolve, reject) => {
        wx.request({
          url: fullUrl,
          method,
          data,
          header: requestHeader,
          success: resolve,
          fail: reject
        });
      });
      
      const { statusCode, data: responseData } = response;
      
      // 请求成功
      if (statusCode >= 200 && statusCode < 300) {
        return responseData;
      }
      
      // 处理token过期情况
      if (statusCode === 401) {
        if (app.globalData.token && retryCount < maxRetryCount) {
          // 尝试刷新token
          const refreshSuccess = await app.refreshToken();
          if (refreshSuccess) {
            retryCount++;
            // 更新请求头中的token
            requestHeader['Authorization'] = `Bearer ${app.globalData.token}`;
            return sendRequest(); // 刷新成功后重试
          }
        }
        // token刷新失败或无token，跳转到登录页
        app.logout();
        throw new Error('登录已过期，请重新登录');
      }
      
      // 其他错误状态码
      const errorMessage = responseData?.message || `请求失败: ${statusCode}`;
      // 显示友好的错误提示
      if (loading) {
        wx.showToast({
          title: errorMessage,
          icon: 'none',
          duration: 2000
        });
      }
      throw new Error(errorMessage);
      
    } catch (error) {
      // 处理网络错误和业务错误
      console.error(`请求失败 [${url}]:`, error);
      
      // 如果重试次数未用完且是网络错误，进行重试
      if (retryCount < maxRetryCount && (error as any).errno) {
        retryCount++;
        return sendRequest();
      }
      
      // 网络错误显示友好提示
      if ((error as any).errno && loading) {
        wx.showToast({
          title: '网络请求失败，请检查网络连接',
          icon: 'none',
          duration: 2000
        });
      }
      
      // 返回错误信息
      return {
        success: false,
        message: (error as Error).message || '网络请求失败',
        errorCode: (error as any).code
      };
    } finally {
      // 隐藏加载提示
      if (loading) {
        wx.hideLoading();
      }
    }
  };
  
  return sendRequest();
};

/**
 * 验证令牌有效性
 */
export const verifyToken = async (): Promise<boolean> => {
  try {
    const token = wx.getStorageSync('token');
    if (!token) {
      return false;
    }

    const response = await request<{ valid: boolean }>({
      url: '/api/v1/auth/verify',
      method: 'POST',
      data: { token },
      loading: false,
      skipRetry: true
    });

    return response.success && response.data?.valid;
  } catch (error) {
    console.error('Token verification failed:', error);
    return false;
  }
};

/**
 * 刷新令牌
 */
export const refreshToken = async (): Promise<string | null> => {
  try {
    const refreshToken = wx.getStorageSync('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await request<{ token: string; refreshToken: string }>({
      url: '/api/v1/auth/refresh',
      method: 'POST',
      data: { refreshToken },
      loading: false,
      // 刷新令牌请求不参与重试逻辑
      skipRetry: true
    });

    if (response.success && response.data) {
      const { token, refreshToken: newRefreshToken } = response.data;
      wx.setStorageSync('token', token);
      wx.setStorageSync('refreshToken', newRefreshToken);
      
      // 更新全局token
      const app = getApp() as any;
      app.globalData.token = token;
      
      return token;
    }
    
    throw new Error(response.message || 'Failed to refresh token');
  } catch (error) {
    console.error('Failed to refresh token:', error);
    // 清除本地存储的令牌信息
    wx.removeStorageSync('token');
    wx.removeStorageSync('refreshToken');
    return null;
  }
};

/**
 * GET请求快捷方法
 */
export const get = <T = any>(url: string, params?: any, options?: Partial<RequestOptions>): Promise<ResponseData<T>> => {
  return request<T>({
    url,
    method: 'GET',
    data: params,
    ...options
  });
};

/**
 * POST请求快捷方法
 */
export const post = <T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<ResponseData<T>> => {
  return request<T>({
    url,
    method: 'POST',
    data,
    ...options
  });
};

/**
 * PUT请求快捷方法
 */
export const put = <T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<ResponseData<T>> => {
  return request<T>({
    url,
    method: 'PUT',
    data,
    ...options
  });
};

/**
 * DELETE请求快捷方法
 */
export const del = <T = any>(url: string, params?: any, options?: Partial<RequestOptions>): Promise<ResponseData<T>> => {
  return request<T>({
    url,
    method: 'DELETE',
    data: params,
    ...options
  });
};