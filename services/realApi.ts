import { config } from '../config';
import { 
  Property, Tenant, Contract, Bill, Ticket, MaintenanceStaff, 
  Employee, Channel, PromotionChannel, Merchant, SmartDevice, Transaction, DeviceLog, PushMessage
} from '../types';

// --- Response Types ---
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  total?: number;
}

// --- HTTP Client ---
class ApiClient {
  private baseURL: string;
  private token: string | null = null;
  private tenantId: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    
    // Load token from localStorage
    this.token = localStorage.getItem('auth_token');
    // Load tenantId from localStorage
    this.tenantId = localStorage.getItem('current_tenant_id');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
    
    // Extract tenantId from token if present
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.tenantId) {
        this.setTenantId(payload.tenantId);
      }
    } catch (error) {
      console.error('Failed to extract tenantId from token:', error);
    }
  }

  setTenantId(tenantId: string) {
    this.tenantId = tenantId;
    localStorage.setItem('current_tenant_id', tenantId);
  }

  getTenantId(): string | null {
    return this.tenantId;
  }

  clearToken() {
    this.token = null;
    this.tenantId = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_tenant_id');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    // Add tenantId to headers if available
    if (this.tenantId) {
      headers['X-Tenant-ID'] = this.tenantId;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      // 避免过多的日志记录，只记录关键错误
      console.error(`API request failed for ${endpoint}:`, (error as Error).message);
      throw error;
    }
  }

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

  async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: HeadersInit = {};
    
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('Upload request failed:', error);
      throw error;
    }
  }
}

const apiClient = new ApiClient(config.apiBaseUrl);

// --- Service Interfaces ---

interface DashboardService {
  getOverview(): Promise<ApiResponse<{
    stats: any[];
    revenueTrend: any[];
    todos: any[];
    analytics: any;
  }>>;
}

interface SubscriptionService {
  getPackages(): Promise<ApiResponse<{
    packages: any[];
  }>>;
  getCurrentPackage(): Promise<ApiResponse<{
    package: any;
    subscription: any;
  }>>;
  changePackage(packageId: string): Promise<ApiResponse<{
    order: any;
  }>>;
  extendSubscription(days: number): Promise<ApiResponse<{
    order: any;
  }>>;
}

interface PaymentService {
  createOrder(params: { packageId?: string, amount: number, type: string }): Promise<ApiResponse<{
    order: any;
    payUrl: string;
  }>>;
  getOrderStatus(orderId: string): Promise<ApiResponse<{
    status: string;
    order: any;
  }>>;
  getPaymentHistory(): Promise<ApiResponse<{
    orders: any[];
    pagination: any;
  }>>;
}

interface PropertyService {
  list(filter?: any): Promise<ApiResponse<{ properties: Property[], pagination: any }>>;
  get(id: string): Promise<ApiResponse<Property>>;
  create(data: Partial<Property>): Promise<ApiResponse<Property>>;
  update(id: string, data: Partial<Property>): Promise<ApiResponse<Property>>;
  delete(id: string): Promise<ApiResponse<void>>;
  import(file: File): Promise<ApiResponse<{ imported: number }>>;
}

interface TenantService {
  list(): Promise<ApiResponse<{ tenants: Tenant[], pagination?: any }>>;
  create(data: Partial<Tenant>): Promise<ApiResponse<Tenant>>;
  get(id: string): Promise<ApiResponse<Tenant>>;
  update(id: string, data: Partial<Tenant>): Promise<ApiResponse<Tenant>>;
  delete(id: string): Promise<ApiResponse<void>>;
}

interface ContractService {
  list(filter?: any): Promise<ApiResponse<{ contracts: Contract[], pagination?: any }>>;
  create(data: Partial<Contract>): Promise<ApiResponse<Contract>>;
  get(id: string): Promise<ApiResponse<Contract>>;
  update(id: string, data: Partial<Contract>): Promise<ApiResponse<Contract>>;
  delete(id: string): Promise<ApiResponse<void>>;
  initiateSignFlow(id: string): Promise<ApiResponse<boolean>>;
  checkSignStatus(id: string): Promise<ApiResponse<Contract['signStatus']>>;
}

interface FinanceService {
  getSummary(): Promise<ApiResponse<{ income: number, expense: number, pending: number }>>;
  listBills(filter?: any): Promise<ApiResponse<{ bills: Bill[], pagination?: any }>>;
  createBill(data: Partial<Bill>): Promise<ApiResponse<Bill>>;
  getBill(id: string): Promise<ApiResponse<Bill>>;
  updateBill(id: string, data: Partial<Bill>): Promise<ApiResponse<Bill>>;
  deleteBill(id: string): Promise<ApiResponse<void>>;
  listTransactions(): Promise<ApiResponse<{ transactions: Transaction[], pagination?: any }>>;
  getFinancialStats(): Promise<ApiResponse<any>>;
}

interface MaintenanceService {
  listTickets(): Promise<ApiResponse<{ tickets: Ticket[] }>>;
  createTicket(data: Partial<Ticket>): Promise<ApiResponse<Ticket>>;
  listStaff(): Promise<ApiResponse<{ staff: MaintenanceStaff[] }>>;
}

interface IoTService {
  listDevices(): Promise<ApiResponse<{ devices: SmartDevice[] }>>;
  generatePassword(deviceId: string, params: { type: string, phone: string, start: string, end: string }): Promise<ApiResponse<{ pin: string }>>;
  remoteControl(deviceId: string, action: 'open' | 'close' | 'power_on' | 'power_off'): Promise<ApiResponse<boolean>>;
  readMeter(deviceId: string): Promise<ApiResponse<{ reading: number }>>;
  getDeviceLogs(deviceId: string): Promise<ApiResponse<{ logs: DeviceLog[] }>>;
}

interface MarketingService {
  pushVacancy(params: { target: string[], propertyIds: string[], message: string }): Promise<ApiResponse<{ sentCount: number }>>;
  getMessages(role: string): Promise<ApiResponse<{ messages: PushMessage[] }>>;
}

interface UserService {
  login(username: string, password: string): Promise<ApiResponse<{ token: string, employee: Employee }>>;
  getProfile(): Promise<ApiResponse<Employee>>;
  logout(): Promise<void>;
}

interface AnalyticsService {
  getDashboard(): Promise<ApiResponse<{ dashboard: any }>>;
  getTrendData(days: number): Promise<ApiResponse<{ trend: any[] }>>;
  getUserRetention(days: number): Promise<ApiResponse<{ retention: any[] }>>;
  getRFMAnalysis(): Promise<ApiResponse<{ rfm: any[] }>>;
  getPropertyAnalysis(): Promise<ApiResponse<{ properties: any }>>;
  getFinancialReport(startDate: string, endDate: string): Promise<ApiResponse<{ report: any }>>;
}

interface UploadService {
  uploadSingle(file: File, options?: { category?: string, width?: number, height?: number, quality?: number }): Promise<ApiResponse<any>>;
  uploadMultiple(files: File[], options?: { category?: string, width?: number, height?: number, quality?: number }): Promise<ApiResponse<any>>;
  getFile(filename: string, category?: string): Promise<ApiResponse<any>>;
  deleteFile(filename: string, category?: string): Promise<ApiResponse<void>>;
}

// --- Real API Implementations ---

class RealDashboardService implements DashboardService {
  async getOverview() {
    // Note: This would need a dedicated dashboard endpoint in the backend
    // For now, we'll aggregate data from existing endpoints
    const [propertiesResponse, billsResponse, contractsResponse] = await Promise.all([
      apiClient.get('/properties'),
      apiClient.get('/finance/bills'),
      apiClient.get('/contracts')
    ]);

    const properties = propertiesResponse.data?.properties || [];
    const bills = billsResponse.data?.bills || [];
    const contracts = contractsResponse.data?.contracts || [];

    const occupiedCount = properties.filter((p: Property) => p.status === 'OCCUPIED').length;
    const vacantCount = properties.filter((p: Property) => p.status === 'VACANT').length;
    const totalCount = properties.length;
    const occupancyRate = totalCount > 0 ? Math.round((occupiedCount / totalCount) * 100) : 0;

    const paidBills = bills.filter((b: Bill) => b.status === 'PAID');
    const totalIncome = paidBills.reduce((sum: number, bill: Bill) => sum + bill.amount, 0);

    const stats = [
      { label: "本月收款", value: `¥ ${totalIncome.toLocaleString()}`, change: "统计中", type: 'money' },
      { label: "在租房源", value: `${occupiedCount} 间`, change: `空置 ${vacantCount} 间`, type: 'home' },
      { label: "空置房源", value: `${vacantCount} 间`, change: "需尽快出租", type: 'alert' },
      { label: "出租率", value: `${occupancyRate}%`, change: "趋势稳定", type: 'trend' }
    ];

    const todos = [
      { id: 1, title: "合同待签", type: "urgent", count: contracts.filter((c: Contract) => c.status === 'PENDING').length, link: "/contracts", desc: "待签约合同" },
      { id: 2, title: "逾期账单", type: "urgent", count: bills.filter((b: Bill) => b.status === 'OVERDUE').length, link: "/finance", desc: "逾期未付账单" },
      { id: 3, title: "报修待处理", type: "normal", count: 0, link: "/maintenance", desc: "暂无报修" },
    ];

    return { 
      data: {
        stats,
        revenueTrend: [],
        todos,
        analytics: {
          viewings: { total: 0, internal: 0, external: 0, chart: [] },
          deals: { total: 0, internal: 0, external: 0, chart: [] },
          sourceDistribution: { internal: 0, external: 0 }
        }
      }, 
      success: true 
    };
  }
}

class RealPropertyService implements PropertyService {
  async list(filter?: any) {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    
    const endpoint = params.toString() ? `/properties?${params}` : '/properties';
    return apiClient.get(endpoint);
  }

  async get(id: string) {
    return apiClient.get(`/properties/${id}`);
  }

  async create(data: Partial<Property>) {
    return apiClient.post('/properties', data);
  }

  async update(id: string, data: Partial<Property>) {
    return apiClient.put(`/properties/${id}`, data);
  }

  async delete(id: string) {
    return apiClient.delete(`/properties/${id}`);
  }

  async import(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'properties');
    
    return apiClient.upload('/upload/multiple', formData);
  }
}

class RealTenantService implements TenantService {
  async list() {
    return apiClient.get('/tenants');
  }

  async create(data: Partial<Tenant>) {
    return apiClient.post('/tenants', data);
  }

  async get(id: string) {
    return apiClient.get(`/tenants/${id}`);
  }

  async update(id: string, data: Partial<Tenant>) {
    return apiClient.put(`/tenants/${id}`, data);
  }

  async delete(id: string) {
    return apiClient.delete(`/tenants/${id}`);
  }
}

class RealContractService implements ContractService {
  async list(filter?: any) {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    
    const endpoint = params.toString() ? `/contracts?${params}` : '/contracts';
    return apiClient.get(endpoint);
  }

  async create(data: Partial<Contract>) {
    return apiClient.post('/contracts', data);
  }

  async get(id: string) {
    return apiClient.get(`/contracts/${id}`);
  }

  async update(id: string, data: Partial<Contract>) {
    return apiClient.put(`/contracts/${id}`, data);
  }

  async delete(id: string) {
    return apiClient.delete(`/contracts/${id}`);
  }

  async initiateSignFlow(id: string) {
    return apiClient.post(`/contracts/${id}/send-for-signature`);
  }

  async checkSignStatus(id: string) {
    const response = await apiClient.get(`/contracts/${id}`);
    return { data: response.data.signStatus, success: true };
  }
}

class RealFinanceService implements FinanceService {
  async getSummary() {
    return apiClient.get('/finance/stats');
  }

  async listBills(filter?: any) {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    
    const endpoint = params.toString() ? `/finance/bills?${params}` : '/finance/bills';
    return apiClient.get(endpoint);
  }

  async createBill(data: Partial<Bill>) {
    return apiClient.post('/finance/bills', data);
  }

  async getBill(id: string) {
    return apiClient.get(`/finance/bills/${id}`);
  }

  async updateBill(id: string, data: Partial<Bill>) {
    return apiClient.put(`/finance/bills/${id}`, data);
  }

  async deleteBill(id: string) {
    return apiClient.delete(`/finance/bills/${id}`);
  }

  async listTransactions() {
    return apiClient.get('/finance/transactions');
  }

  async getFinancialStats() {
    return apiClient.get('/finance/stats');
  }
}

class RealMaintenanceService implements MaintenanceService {
  async listTickets() {
    return apiClient.get('/maintenance/tickets');
  }

  async createTicket(data: Partial<Ticket>) {
    return apiClient.post('/maintenance/tickets', data);
  }

  async listStaff() {
    return apiClient.get('/maintenance/staff');
  }
}

class RealIoTService implements IoTService {
  async listDevices() {
    return apiClient.get('/iot/devices');
  }

  async generatePassword(deviceId: string, params: { type: string, phone: string, start: string, end: string }) {
    return apiClient.post(`/iot/devices/${deviceId}/generate-password`, params);
  }

  async remoteControl(deviceId: string, action: 'open' | 'close' | 'power_on' | 'power_off') {
    return apiClient.post(`/iot/devices/${deviceId}/control`, { action });
  }

  async readMeter(deviceId: string) {
    return apiClient.get(`/iot/devices/${deviceId}/meter`);
  }

  async getDeviceLogs(deviceId: string) {
    return apiClient.get(`/iot/devices/${deviceId}/logs`);
  }
}

class RealMarketingService implements MarketingService {
  async pushVacancy(params: { target: string[], propertyIds: string[], message: string }) {
    return apiClient.post('/marketing/push', params);
  }

  async getMessages(role: string) {
    return apiClient.get(`/marketing/messages?role=${role}`);
  }
}

class RealUserService implements UserService {
  async login(username: string, password: string) {
    const response = await apiClient.post('/auth/login', { phone: username, password });
    
    if (response.success && response.data.token) {
      apiClient.setToken(response.data.token);
    }
    
    return response;
  }

  async getProfile() {
    return apiClient.get('/auth/profile');
  }

  async logout() {
    apiClient.clearToken();
    return Promise.resolve();
  }
}

class RealUploadService implements UploadService {
  async uploadSingle(file: File, options?: { category?: string, width?: number, height?: number, quality?: number }) {
    const formData = new FormData();
    formData.append('image', file);
    
    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, String(value));
        }
      });
    }
    
    return apiClient.upload('/upload/single', formData);
  }

  async uploadMultiple(files: File[], options?: { category?: string, width?: number, height?: number, quality?: number }) {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    
    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, String(value));
        }
      });
    }
    
    return apiClient.upload('/upload/multiple', formData);
  }

  async getFile(filename: string, category?: string) {
    const params = category ? `?category=${category}` : '';
    return apiClient.get(`/upload/files/${filename}${params}`);
  }

  async deleteFile(filename: string, category?: string) {
    const params = category ? `?category=${category}` : '';
    return apiClient.delete(`/upload/files/${filename}${params}`);
  }
}

class RealSubscriptionService implements SubscriptionService {
  async getPackages() {
    return apiClient.get('/subscription/packages');
  }

  async getCurrentPackage() {
    return apiClient.get('/subscription/current');
  }

  async changePackage(packageId: string) {
    return apiClient.post('/subscription/change', { packageId });
  }

  async extendSubscription(days: number) {
    return apiClient.post('/subscription/extend', { days });
  }
}

class RealPaymentService implements PaymentService {
  async createOrder(params: { packageId?: string, amount: number, type: string }) {
    return apiClient.post('/payment/order', params);
  }

  async getOrderStatus(orderId: string) {
    return apiClient.get(`/payment/order/${orderId}/status`);
  }

  async getPaymentHistory() {
    return apiClient.get('/payment/history');
  }
}

class RealAnalyticsService implements AnalyticsService {
  async getDashboard() {
    return apiClient.get('/analytics/dashboard');
  }

  async getTrendData(days = 30) {
    return apiClient.get(`/analytics/trend?days=${days}`);
  }

  async getUserRetention(days = 30) {
    return apiClient.get(`/analytics/retention?days=${days}`);
  }

  async getRFMAnalysis() {
    return apiClient.get('/analytics/rfm');
  }

  async getPropertyAnalysis() {
    return apiClient.get('/analytics/properties');
  }

  async getFinancialReport(startDate: string, endDate: string) {
    return apiClient.get(`/analytics/financial-report?startDate=${startDate}&endDate=${endDate}`);
  }
}

// --- Export Services ---
export const realServices = {
  dashboard: new RealDashboardService(),
  properties: new RealPropertyService(),
  tenants: new RealTenantService(),
  contracts: new RealContractService(),
  finance: new RealFinanceService(),
  maintenance: new RealMaintenanceService(),
  iot: new RealIoTService(),
  marketing: new RealMarketingService(),
  users: new RealUserService(),
  upload: new RealUploadService(),
  subscription: new RealSubscriptionService(),
  payment: new RealPaymentService(),
  analytics: new RealAnalyticsService(),
};

export { ApiClient, apiClient };