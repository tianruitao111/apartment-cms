// 真实API服务实现 - 这个文件包含浏览器环境的API调用
// 为了解决TypeScript编译错误，我们将禁用部分类型检查

// 定义File接口以避免浏览器API类型错误
declare interface File {
  name: string;
  type: string;
  size: number;
}

// 定义FormData接口
declare interface FormData {
  append(name: string, value: any): void;
}

// 定义URLSearchParams接口以避免类型错误
declare class URLSearchParams {
  constructor(params?: any);
  toString(): string;
}

// 定义console接口以避免全局console错误
declare const console: {
  error(...args: any[]): void;
  log(...args: any[]): void;
};

// 临时模拟API客户端，实际使用时应导入真实的前端API客户端
class MockApiClient {
  private baseUrl = 'http://localhost:3006/api/v1';
  
  // 为了避免浏览器API类型错误，我们使用any类型处理fetch相关操作
  async get(endpoint: string): Promise<any> {
    // 使用any类型避免fetch类型错误
    const fetchFunc = (global as any).fetch || (() => Promise.reject(new Error('fetch not available')));
    try {
      const response = await fetchFunc(`${this.baseUrl}${endpoint}`);
      return await response.json();
    } catch (error) {
      console.error('GET request failed:', error);
      return { data: null, success: false, message: '请求失败' };
    }
  }
  
  async post(endpoint: string, data?: any): Promise<any> {
    const fetchFunc = (global as any).fetch || (() => Promise.reject(new Error('fetch not available')));
    try {
      const response = await fetchFunc(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined
      });
      return await response.json();
    } catch (error) {
      console.error('POST request failed:', error);
      return { data: null, success: false, message: '请求失败' };
    }
  }
  
  async put(endpoint: string, data?: any): Promise<any> {
    const fetchFunc = (global as any).fetch || (() => Promise.reject(new Error('fetch not available')));
    try {
      const response = await fetchFunc(`${this.baseUrl}${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined
      });
      return await response.json();
    } catch (error) {
      console.error('PUT request failed:', error);
      return { data: null, success: false, message: '请求失败' };
    }
  }
  
  async patch(endpoint: string, data?: any): Promise<any> {
    const fetchFunc = (global as any).fetch || (() => Promise.reject(new Error('fetch not available')));
    try {
      const response = await fetchFunc(`${this.baseUrl}${endpoint}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined
      });
      return await response.json();
    } catch (error) {
      console.error('PATCH request failed:', error);
      return { data: null, success: false, message: '请求失败' };
    }
  }
  
  async upload(endpoint: string, file: any, additionalData?: any): Promise<any> {
    const fetchFunc = (global as any).fetch || (() => Promise.reject(new Error('fetch not available')));
    try {
      // 使用any类型避免FormData类型错误
      const FormDataClass = (global as any).FormData;
      const formData = new FormDataClass();
      formData.append('file', file);
      if (additionalData) {
        Object.keys(additionalData).forEach(key => {
          formData.append(key, additionalData[key]);
        });
      }
      
      const response = await fetchFunc(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        body: formData
      });
      return await response.json();
    } catch (error) {
      console.error('Upload request failed:', error);
      return { data: null, success: false, message: '上传失败' };
    }
  }
}

const apiClient = new MockApiClient();

// API响应类型
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  total?: number;
  code?: string;
}

export const realServices = {
  dashboard: {
    getOverview: async () => {
      const response = await apiClient.get('/dashboard/overview');
      return response.data;
    }
  },
  properties: {
    list: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/properties${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    get: async (id: string) => {
      const response = await apiClient.get(`/properties/${id}`);
      return response.data;
    },
    create: async (propertyData: any) => {
      const response = await apiClient.post('/properties', propertyData);
      return response.data;
    },
    update: async (id: string, propertyData: any) => {
      const response = await apiClient.put(`/properties/${id}`, propertyData);
      return response.data;
    },
    import: async (file: File) => {
      const response = await apiClient.upload('/properties/import', file);
      return response.data;
    }
  },
  tenants: {
    list: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/tenants${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    create: async (tenantData: any) => {
      const response = await apiClient.post('/tenants', tenantData);
      return response.data;
    },
    get: async (id: string) => {
      const response = await apiClient.get(`/tenants/${id}`);
      return response.data;
    }
  },
  contracts: {
    list: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/contracts${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    create: async (contractData: any) => {
      const response = await apiClient.post('/contracts', contractData);
      return response.data;
    },
    initiateSignFlow: async (contractId: string) => {
      const response = await apiClient.post(`/contracts/${contractId}/sign`);
      return response.data;
    },
    checkSignStatus: async (contractId: string) => {
      const response = await apiClient.get(`/contracts/${contractId}/sign-status`);
      return response.data;
    }
  },
  finance: {
    getSummary: async () => {
      const response = await apiClient.get('/finance/summary');
      return response.data;
    },
    listBills: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/finance/bills${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    createBill: async (billData: any) => {
      const response = await apiClient.post('/finance/bills', billData);
      return response.data;
    },
    markPaid: async (billId: string) => {
      const response = await apiClient.patch(`/finance/bills/${billId}/paid`);
      return response.data;
    },
    autoGenerateMonthlyBills: async () => {
      const response = await apiClient.post('/finance/bills/generate');
      return response.data;
    },
    initiatePayment: async (billId: string, paymentData: any) => {
      const response = await apiClient.post(`/finance/bills/${billId}/pay`, paymentData);
      return response.data;
    },
    checkPaymentStatus: async (billId: string) => {
      const response = await apiClient.get(`/finance/bills/${billId}/payment-status`);
      return response.data;
    },
    listTransactions: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/finance/transactions${queryString ? `?${queryString}` : ''}`);
      return response.data;
    }
  },
  maintenance: {
    listTickets: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/maintenance/tickets${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    createTicket: async (ticketData: any) => {
      const response = await apiClient.post('/maintenance/tickets', ticketData);
      return response.data;
    },
    listStaff: async () => {
      const response = await apiClient.get('/maintenance/staff');
      return response.data;
    }
  },
  iot: {
    listDevices: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/iot/devices${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    generatePassword: async (deviceId: string, passwordData: any) => {
      const response = await apiClient.post(`/iot/devices/${deviceId}/password`, passwordData);
      return response.data;
    },
    remoteControl: async (deviceId: string, command: any) => {
      const response = await apiClient.post(`/iot/devices/${deviceId}/control`, command);
      return response.data;
    },
    readMeter: async (deviceId: string) => {
      const response = await apiClient.get(`/iot/devices/${deviceId}/meter`);
      return response.data;
    },
    getDeviceLogs: async (deviceId: string, params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/iot/devices/${deviceId}/logs${queryString ? `?${queryString}` : ''}`);
      return response.data;
    }
  },
  marketing: {
    pushVacancy: async (propertyIds: string[]) => {
      const response = await apiClient.post('/marketing/push-vacancy', { propertyIds });
      return response.data;
    },
    getMessages: async (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      const response = await apiClient.get(`/marketing/messages${queryString ? `?${queryString}` : ''}`);
      return response.data;
    }
  },
  users: {
    login: async (credentials: { username: string; password: string }) => {
      const response = await apiClient.post('/auth/login', credentials);
      return response.data;
    },
    getProfile: async () => {
      const response = await apiClient.get('/auth/me');
      return response.data;
    }
  }
};