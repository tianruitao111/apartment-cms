/**
 * 网络请求封装
 */

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: any;
  showLoading?: boolean;
  loadingText?: string;
}

interface Response<T = any> {
  success: boolean;
  data: T;
  message: string;
  code: number;
}

const app = getApp<IAppOption>();

/**
 * 请求拦截器
 */
function requestInterceptor(options: RequestOptions) {
  // 添加token
  const token = app.globalData.token;
  if (token) {
    options.header = {
      ...options.header,
      'Authorization': `Bearer ${token}`
    };
  }

  // 添加时间戳（防止缓存）
  if (options.method === 'GET' && options.data) {
    options.data._t = Date.now();
  }

  return options;
}

/**
 * 响应拦截器
 */
function responseInterceptor(response: any): Promise<any> {
  const { statusCode, data } = response;

  // HTTP状态码检查
  if (statusCode !== 200) {
    return Promise.reject({
      message: `HTTP错误: ${statusCode}`,
      statusCode
    });
  }

  // 业务状态码检查
  if (!data.success) {
    // token过期，跳转登录
    if (data.code === 401) {
      app.clearLoginStatus();
      wx.redirectTo({
        url: '/pages/auth/login'
      });
      return Promise.reject(data);
    }

    return Promise.reject(data);
  }

  return Promise.resolve(data);
}

/**
 * 发起请求
 */
export function request<T = any>(options: RequestOptions): Promise<Response<T>> {
  return new Promise((resolve, reject) => {
    // 显示加载提示
    if (options.showLoading !== false) {
      wx.showLoading({
        title: options.loadingText || '加载中...',
        mask: true
      });
    }

    // 请求拦截
    options = requestInterceptor(options);

    // 完整URL
    const url = options.url.startsWith('http') 
      ? options.url 
      : `${app.globalData.apiBaseUrl}${options.url}`;

    wx.request({
      url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...options.header
      },
      success: (res) => {
        responseInterceptor(res)
          .then(resolve)
          .catch(reject);
      },
      fail: (error) => {
        console.error('请求失败:', error);
        reject({
          success: false,
          message: '网络请求失败',
          error
        });
      },
      complete: () => {
        // 隐藏加载提示
        if (options.showLoading !== false) {
          wx.hideLoading();
        }
      }
    });
  });
}

/**
 * GET请求
 */
export function get<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<Response<T>> {
  return request<T>({
    url,
    method: 'GET',
    data,
    ...options
  });
}

/**
 * POST请求
 */
export function post<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<Response<T>> {
  return request<T>({
    url,
    method: 'POST',
    data,
    ...options
  });
}

/**
 * PUT请求
 */
export function put<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<Response<T>> {
  return request<T>({
    url,
    method: 'PUT',
    data,
    ...options
  });
}

/**
 * DELETE请求
 */
export function del<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<Response<T>> {
  return request<T>({
    url,
    method: 'DELETE',
    data,
    ...options
  });
}

/**
 * 上传文件
 */
export function uploadFile(filePath: string, name: string = 'file', formData?: any): Promise<any> {
  return new Promise((resolve, reject) => {
    wx.showLoading({
      title: '上传中...',
      mask: true
    });

    const token = app.globalData.token;

    wx.uploadFile({
      url: `${app.globalData.apiBaseUrl}/upload`,
      filePath,
      name,
      formData,
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data);
          if (data.success) {
            resolve(data);
          } else {
            reject(data);
          }
        } catch (error) {
          reject({ message: '上传失败' });
        }
      },
      fail: reject,
      complete: () => {
        wx.hideLoading();
      }
    });
  });
}

/**
 * 下载文件
 */
export function downloadFile(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    wx.showLoading({
      title: '下载中...',
      mask: true
    });

    wx.downloadFile({
      url,
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.tempFilePath);
        } else {
          reject({ message: '下载失败' });
        }
      },
      fail: reject,
      complete: () => {
        wx.hideLoading();
      }
    });
  });
}

export default {
  request,
  get,
  post,
  put,
  del,
  uploadFile,
  downloadFile
};
