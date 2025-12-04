import { config } from '../config';

// API响应类型
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  total?: number;
  code?: string;
}

// API客户端类
class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.baseUrl = config.apiBaseUrl;
    
    // 从localStorage恢复token
    this.restoreTokens();
  }

  // 恢复token
  private restoreTokens(): void {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('accessToken');
      this.refreshToken = localStorage.getItem('refreshToken');
    }
  }

  // 保存token
  private saveTokens(accessToken: string, refreshToken?: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
    }
  }

  // 清除token
  private clearTokens(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      this.accessToken = null;
      this.refreshToken = null;
    }
  }

  // 获取认证头
  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  // 通用请求方法
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      ...this.getAuthHeaders(),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      // 处理401错误，尝试刷新token
      if (response.status === 401 && data.code === 'TOKEN_EXPIRED' && this.refreshToken) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          // 重试原请求
          const newHeaders = {
            ...this.getAuthHeaders(),
            ...options.headers,
          };
          const retryResponse = await fetch(url, {
            ...options,
            headers: newHeaders,
          });
          return retryResponse.json();
        }
      }

      // 检查响应状态
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // 刷新访问令牌
  private async refreshAccessToken(): Promise<boolean> {
    if (!this.refreshToken) return false;

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: this.refreshToken,
        }),
      });

      const data = await response.json();

      if (data.success) {
        this.saveTokens(data.data.accessToken, data.data.refreshToken);
        return true;
      } else {
        // 刷新失败，清除token
        this.clearTokens();
        return false;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.clearTokens();
      return false;
    }
  }

  // HTTP方法
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // 文件上传
  async upload<T>(endpoint: string, file: File, additionalData?: Record<string, any>): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    const headers: Record<string, string> = {};
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    return response.json();
  }

  // 认证相关方法
  async login(credentials: { username: string; password: string }) {
    const response = await this.post('/auth/login', credentials);
    if (response.success && response.data.accessToken) {
      this.saveTokens(response.data.accessToken, response.data.refreshToken);
    }
    return response;
  }

  async register(userData: any) {
    const response = await this.post('/auth/register', userData);
    if (response.success && response.data.accessToken) {
      this.saveTokens(response.data.accessToken, response.data.refreshToken);
    }
    return response;
  }

  async logout() {
    try {
      await this.post('/auth/logout');
    } finally {
      this.clearTokens();
    }
  }

  async refreshAuthToken() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.post('/auth/refresh', {
      refreshToken: this.refreshToken,
    });

    if (response.success) {
      this.saveTokens(response.data.accessToken, response.data.refreshToken);
    }

    return response;
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  // 检查是否已登录
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  // 获取当前用户信息（如果有缓存的话）
  getCurrentUserFromStorage() {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('currentUser');
      return userData ? JSON.parse(userData) : null;
    }
    return null;
  }

  // 设置当前用户信息到缓存
  setCurrentUserToStorage(user: any) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
  }

  // 清除当前用户信息缓存
  clearCurrentUserFromStorage() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
    }
  }
}

// 创建单例实例
export const apiClient = new ApiClient();

// 导出默认实例
export default apiClient;