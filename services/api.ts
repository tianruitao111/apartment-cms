
import { config } from '../config';
import { 
  Property, Tenant, Contract, Bill, Ticket, MaintenanceStaff, 
  Employee, Channel, PromotionChannel, Merchant, SmartDevice, Transaction, DeviceLog, PushMessage
} from '../types';
import { 
  mockProperties, mockTenants, mockContracts, mockBills, 
  mockTickets, mockStaff, mockEmployees, mockChannels, 
  mockPromotionChannels, mockMerchants, mockSmartDevices 
} from './mockData';

// Import real API services
import { realServices } from './realApi';

// --- Response Types ---
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  total?: number;
}

// --- Service Interfaces ---

interface DashboardService {
  getOverview(): Promise<ApiResponse<{
    stats: any[];
    revenueTrend: any[];
    todos: any[];
    analytics: any;
  }>>;
}

interface PropertyService {
  list(filter?: any): Promise<ApiResponse<Property[]>>;
  get(id: string): Promise<ApiResponse<Property | null>>;
  create(data: Partial<Property>): Promise<ApiResponse<Property>>;
  update(id: string, data: Partial<Property>): Promise<ApiResponse<Property>>;
  import(file: File): Promise<ApiResponse<{ imported: number }>>;
}

interface TenantService {
  list(): Promise<ApiResponse<Tenant[]>>;
  create(data: Partial<Tenant>): Promise<ApiResponse<Tenant>>;
  get(id: string): Promise<ApiResponse<Tenant | null>>;
}

interface ContractService {
  list(filter?: any): Promise<ApiResponse<Contract[]>>;
  create(data: Partial<Contract>): Promise<ApiResponse<Contract>>;
  // Phase 2: E-Sign
  initiateSignFlow(id: string): Promise<ApiResponse<boolean>>;
  checkSignStatus(id: string): Promise<ApiResponse<Contract['signStatus']>>;
}

interface FinanceService {
  getSummary(): Promise<ApiResponse<{ income: number, expense: number, pending: number }>>;
  listBills(filter?: any): Promise<ApiResponse<Bill[]>>;
  createBill(data: Partial<Bill>): Promise<ApiResponse<Bill>>;
  markPaid(id: string): Promise<ApiResponse<boolean>>;
  // Phase 2: Billing Engine & Payments
  autoGenerateMonthlyBills(): Promise<ApiResponse<{ generated: number }>>;
  initiatePayment(billId: string, method: 'wechat' | 'alipay'): Promise<ApiResponse<{ payParams: any, transactionId: string }>>;
  checkPaymentStatus(transactionId: string): Promise<ApiResponse<'success' | 'pending' | 'failed'>>;
  listTransactions(): Promise<ApiResponse<Transaction[]>>;
}

interface MaintenanceService {
  listTickets(): Promise<ApiResponse<Ticket[]>>;
  createTicket(data: Partial<Ticket>): Promise<ApiResponse<Ticket>>;
  listStaff(): Promise<ApiResponse<MaintenanceStaff[]>>;
}

interface IoTService {
  listDevices(): Promise<ApiResponse<SmartDevice[]>>;
  // Phase 3: Hardware Control
  generatePassword(deviceId: string, params: { type: string, phone: string, start: string, end: string }): Promise<ApiResponse<{ pin: string }>>;
  remoteControl(deviceId: string, action: 'open' | 'close' | 'power_on' | 'power_off'): Promise<ApiResponse<boolean>>;
  readMeter(deviceId: string): Promise<ApiResponse<{ reading: number }>>;
  getDeviceLogs(deviceId: string): Promise<ApiResponse<DeviceLog[]>>;
}

interface MarketingService {
  pushVacancy(params: { target: string[], propertyIds: string[], message: string }): Promise<ApiResponse<{ sentCount: number }>>;
  getMessages(role: string): Promise<ApiResponse<PushMessage[]>>;
}

interface UserService {
  login(username: string, password: string): Promise<ApiResponse<{ token: string, user: Employee }>>;
  getProfile(): Promise<ApiResponse<Employee>>;
}

interface SubscriptionService {
  getPackages(): Promise<ApiResponse<{ packages: any[] }>>;
  getCurrentPackage(): Promise<ApiResponse<{ package: any, subscription: any }>>;
  changePackage(packageId: string): Promise<ApiResponse<{ order: any }>>;
  extendSubscription(days: number): Promise<ApiResponse<{ order: any }>>;
}

interface AnalyticsService {
  getDashboard(): Promise<ApiResponse<{ dashboard: any }>>;
  getTrendData(days: number): Promise<ApiResponse<{ trend: any[] }>>;
  getUserRetention(days: number): Promise<ApiResponse<{ retention: any[] }>>;
  getRFMAnalysis(): Promise<ApiResponse<{ rfm: any[] }>>;
  getPropertyAnalysis(): Promise<ApiResponse<{ properties: any }>>;
  getFinancialReport(startDate: string, endDate: string): Promise<ApiResponse<{ report: any }>>;
}

interface PaymentService {
  createOrder(params: { packageId?: string, amount: number, type: string }): Promise<ApiResponse<{ order: any, payUrl: string }>>;
  getOrderStatus(orderId: string): Promise<ApiResponse<{ status: string, order: any }>>;
  getPaymentHistory(): Promise<ApiResponse<{ orders: any[], pagination: any }>>;
  getStats(): Promise<ApiResponse<{ totalRevenue: number, pendingPayments: number, successfulPayments: number, failedPayments: number }>>;
  listOrders(): Promise<ApiResponse<any[]>>;
  listRefunds(): Promise<ApiResponse<any[]>>;
  createRefund(params: { orderId: string, amount: number, reason: string, description: string }): Promise<ApiResponse<any>>;
}

interface MerchantService {
  list(filter?: any): Promise<ApiResponse<Merchant[]>>;
  get(id: string): Promise<ApiResponse<Merchant | null>>;
  create(data: Partial<Merchant>): Promise<ApiResponse<Merchant>>;
  update(id: string, data: Partial<Merchant>): Promise<ApiResponse<Merchant>>;
  delete(id: string): Promise<ApiResponse<boolean>>;
  updateStatus(id: string, status: string): Promise<ApiResponse<Merchant>>;
}

// --- Mock Implementations (Simulating Backend Logic) ---

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class MockDashboardService implements DashboardService {
  async getOverview() {
    await delay(800); // Simulate heavy calculation
    
    // Aggregate real data from mocks
    const occupiedCount = mockProperties.filter(p => p.status === 'occupied').length;
    const vacantCount = mockProperties.filter(p => p.status === 'vacant').length;
    const totalCount = mockProperties.length;
    const occupancyRate = totalCount > 0 ? Math.round((occupiedCount / totalCount) * 100) : 0;

    const stats = [
        { label: "今日收款", value: "¥ 12,450", change: "较昨日 +5.2%", type: 'money' },
        { label: "在租房源", value: `${occupiedCount} 间`, change: `空置 ${vacantCount} 间`, type: 'home' },
        { label: "空置房源", value: `${vacantCount} 间`, change: "需尽快出租", type: 'alert' },
        { label: "出租率", value: `${occupancyRate}%`, change: "趋势稳定", type: 'trend' }
    ];

    const todos = [
        { id: 1, title: "合同待签", type: "urgent", count: 2, link: "/contracts", desc: "租客张三的合同A待签" },
        { id: 2, title: "逾期账单", type: "urgent", count: mockBills.filter(b => b.status === 'overdue').length, link: "/finance", desc: "3笔账单已逾期" },
        { id: 3, title: "报修待处理", type: "normal", count: mockTickets.filter(t => t.status === 'pending').length, link: "/maintenance", desc: "CBD公寓有新的报修" },
    ];

    // Analytics Mock
    const analytics = {
        viewings: { total: 124, internal: 82, external: 42, chart: [4, 7, 5, 8, 12, 9, 15] },
        deals: { total: 18, internal: 10, external: 8, chart: [1, 2, 0, 3, 4, 2, 6] },
        sourceDistribution: { internal: 60, external: 40 }
    };

    return { 
        data: {
            stats,
            revenueTrend: [{ month: '6月', value: 35 }, { month: '7月', value: 42 }, { month: '8月', value: 38 }, { month: '9月', value: 55 }, { month: '10月', value: 48 }, { month: '11月', value: 62 }],
            todos,
            analytics
        }, 
        success: true 
    };
  }
}

class MockPropertyService implements PropertyService {
  async list(filter?: any) {
    await delay(600);
    return { data: [...mockProperties], success: true };
  }
  async get(id: string) {
    await delay(300);
    const prop = mockProperties.find(p => p.id === id) || null;
    return { data: prop, success: !!prop };
  }
  async create(data: Partial<Property>) {
    await delay(800);
    const newProp = { ...data, id: `PROP-${Date.now()}` } as Property;
    // In a real app, we would push to DB here
    return { data: newProp, success: true };
  }
  async update(id: string, data: Partial<Property>) {
    await delay(500);
    return { data: { ...mockProperties[0], ...data }, success: true };
  }
  async import(file: File) {
    await delay(1500);
    return { data: { imported: 5 }, success: true };
  }
}

class MockTenantService implements TenantService {
  async list() {
    await delay(500);
    return { data: [...mockTenants], success: true };
  }
  async create(data: Partial<Tenant>) {
    await delay(700);
    const newTenant = { ...data, id: `T-${Date.now()}` } as Tenant;
    return { data: newTenant, success: true };
  }
  async get(id: string) {
      await delay(300);
      const tenant = mockTenants.find(t => t.id === id) || null;
      return { data: tenant, success: !!tenant };
  }
}

// Stateful Mock for E-Sign Progression
const signStatusMap: Record<string, number> = {}; // Tracks step index for each contract

class MockContractService implements ContractService {
    async list(filter?: any) {
        await delay(500);
        return { data: [...mockContracts], success: true };
    }
    async get(id: string) {
        await delay(300);
        const contract = mockContracts.find(c => c.id === id) || null;
        return { data: contract, success: !!contract };
    }
    async create(data: Partial<Contract>) {
        await delay(800);
        const newContract = { 
            ...data, 
            id: `C-${Date.now()}`,
            // Phase 2: Init E-Sign status
            signStatus: { step: 'sent' } 
        } as Contract;
        
        // Initialize mock tracking
        signStatusMap[newContract.id] = 0;
        
        return { data: newContract, success: true };
    }
    
    async initiateSignFlow(id: string) {
        await delay(1000); // Call Tencent E-Sign API
        signStatusMap[id] = 0; // Reset to sent
        return { data: true, success: true };
    }

    async checkSignStatus(id: string) {
        await delay(600);
        
        // Simulate progression: Sent -> Viewed -> Signed -> Sealed -> Complete
        const steps: Contract['signStatus']['step'][] = ['sent', 'viewed', 'signed_tenant', 'sealed', 'complete'];
        
        const currentIdx = signStatusMap[id] !== undefined ? signStatusMap[id] : 0;
        const nextIdx = Math.min(currentIdx + 1, steps.length - 1);
        signStatusMap[id] = nextIdx;

        const result: Contract['signStatus'] = { 
            step: steps[nextIdx], 
            tenantSignTime: nextIdx >= 2 ? new Date().toISOString() : undefined,
            sealTime: nextIdx >= 3 ? new Date().toISOString() : undefined
        };
        
        return { data: result, success: true };
    }
}

// Mock Transactions Store
const mockTransactions: Transaction[] = [
    { id: 'TX-001', billId: 'B-1001', amount: 4500, method: 'wechat', status: 'success', paidAt: '2023-10-05 10:00', payerName: '张三' }
];

class MockFinanceService implements FinanceService {
  async getSummary() {
    await delay(400);
    return { 
      data: { income: 124500, expense: 32000, pending: 15400 }, 
      success: true 
    };
  }
  async listBills() { await delay(500); return { data: [...mockBills], success: true }; }
  async createBill(data: Partial<Bill>) { await delay(600); return { data: { ...data, id: `B-${Date.now()}` } as Bill, success: true }; }
  async markPaid(id: string) { await delay(300); return { data: true, success: true }; }

  // Phase 2: Billing Engine
  async autoGenerateMonthlyBills() {
      await delay(2000); // Simulate processing all tenants
      // In real backend, this iterates active tenants and creates bills
      return { data: { generated: 12 }, success: true };
  }
  
  async initiatePayment(billId: string, method: 'wechat' | 'alipay') {
      await delay(1000); // Call WeChat Pay API
      return { 
          data: { 
              payParams: { appId: 'wx888', timeStamp: Date.now() }, 
              transactionId: `TRX-${Date.now()}` 
          }, 
          success: true 
      };
  }

  async checkPaymentStatus(transactionId: string) {
      await delay(500);
      // Simulate polling success
      // Create a mock transaction
      if (!mockTransactions.find(t => t.id === transactionId)) {
          mockTransactions.unshift({
              id: transactionId,
              billId: 'B-MOCK',
              amount: 320.5,
              method: 'wechat',
              status: 'success',
              paidAt: new Date().toISOString(),
              payerName: '当前用户'
          });
      }
      return { data: 'success' as const, success: true };
  }

  async listTransactions() {
      await delay(400);
      return { data: [...mockTransactions], success: true };
  }
}

class MockMaintenanceService implements MaintenanceService {
    async listTickets() { await delay(500); return { data: [...mockTickets], success: true }; }
    async createTicket(data: Partial<Ticket>) { await delay(600); return { data: { ...data, id: `TK-${Date.now()}` } as Ticket, success: true }; }
    async listStaff() { await delay(400); return { data: [...mockStaff], success: true }; }
}

class MockIoTService implements IoTService {
  async listDevices() { await delay(600); return { data: [...mockSmartDevices], success: true }; }
  
  async generatePassword(deviceId: string, params: any) {
    await delay(1500); // Simulate interacting with TTLock/Tuya Cloud
    // Generate a random 6-digit PIN
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    return { data: { pin }, success: true };
  }

  async remoteControl(deviceId: string, action: string) {
    await delay(2000); // Simulate network latency to device
    return { data: true, success: true };
  }

  async readMeter(deviceId: string) {
    await delay(1200);
    // Return a random incremented reading
    const newReading = 2450 + Math.floor(Math.random() * 100);
    return { data: { reading: newReading }, success: true };
  }

  async getDeviceLogs(deviceId: string) {
    await delay(500);
    const logs: DeviceLog[] = [
      { id: 'LOG-1', deviceId, deviceName: 'Device', type: 'info', content: '门锁已上锁', operator: 'System', timestamp: '2023-11-01 22:00:00' },
      { id: 'LOG-2', deviceId, deviceName: 'Device', type: 'command', content: '远程开门成功', operator: 'Admin', timestamp: '2023-11-01 14:30:00' },
      { id: 'LOG-3', deviceId, deviceName: 'Device', type: 'info', content: '密码开门 (租客)', operator: 'Tenant', timestamp: '2023-11-01 08:15:00' },
      { id: 'LOG-4', deviceId, deviceName: 'Device', type: 'alert', content: '电量低于 20%', operator: 'System', timestamp: '2023-10-30 09:00:00' }
    ];
    return { data: logs, success: true };
  }
}

// Store mock messages in memory
const mockMessagesStore: PushMessage[] = [
    { id: 'MSG-001', title: '🔥 高佣急推', body: '阳光花园 2-1-102 空置超过3天，佣金上浮至 80%！', type: 'vacancy', target: ['external'], createdAt: '1小时前', propertyIds: ['CY-001'] },
    { id: 'MSG-002', title: '佣金结算通知', body: '10月份佣金已结算发放，请查收。', type: 'system', target: ['external'], createdAt: '昨天' }
];

class MockMarketingService implements MarketingService {
    async pushVacancy(params: { target: string[], propertyIds: string[], message: string }) {
        await delay(1000);
        const newMessage: PushMessage = {
            id: `MSG-${Date.now()}`,
            title: '🔔 房源动态推送',
            body: params.message,
            type: 'vacancy',
            target: params.target as any,
            createdAt: '刚刚',
            propertyIds: params.propertyIds
        };
        mockMessagesStore.unshift(newMessage);
        return { data: { sentCount: params.target.length * 15 }, success: true }; // Mock 15 agents per target group
    }

    async getMessages(role: string) {
        await delay(500);
        // Simple filter: if external role, show external messages
        return { data: mockMessagesStore, success: true };
    }
}

class MockUserService implements UserService {
  async login(u: string, p: string) { await delay(800); return { data: { token: 'mock', user: mockEmployees[0] }, success: true }; }
  async getProfile() { await delay(400); return { data: mockEmployees[0], success: true }; }
}

// --- API Client Factory ---
class MockSubscriptionService implements SubscriptionService {
  async getPackages() {
    await delay(500);
    return {
      data: {
        packages: [
          {
            id: 'basic',
            name: '基础版',
            price: 99,
            description: '适合小型公寓管理',
            features: ['最多50套房源', '基础财务报表', '租客管理', '合同管理'],
            isRecommended: false
          },
          {
            id: 'pro',
            name: '专业版',
            price: 299,
            description: '适合中型公寓管理',
            features: ['最多200套房源', '高级财务报表', '租客管理', '合同管理', '智能设备集成', '渠道管理'],
            isRecommended: true
          },
          {
            id: 'enterprise',
            name: '企业版',
            price: 999,
            description: '适合大型公寓管理',
            features: ['无限房源', '高级财务报表', '租客管理', '合同管理', '智能设备集成', '渠道管理', '自定义报表', 'API接入'],
            isRecommended: false
          }
        ]
      },
      success: true
    };
  }

  async getCurrentPackage() {
    await delay(500);
    return {
      data: {
        package: {
          id: 'basic',
          name: '基础版',
          price: 99,
          description: '适合小型公寓管理',
          features: ['最多50套房源', '基础财务报表', '租客管理', '合同管理']
        },
        subscription: {
          id: 'sub-001',
          startDate: '2023-01-01',
          endDate: '2023-12-31',
          status: 'active',
          autoRenew: true
        }
      },
      success: true
    };
  }

  async changePackage(packageId: string) {
    await delay(800);
    return {
      data: {
        order: {
          id: 'order-001',
          packageId,
          amount: 299,
          status: 'pending',
          createdAt: new Date().toISOString()
        }
      },
      success: true
    };
  }

  async extendSubscription(days: number) {
    await delay(800);
    return {
      data: {
        order: {
          id: 'order-002',
          amount: (99 / 30) * days,
          status: 'pending',
          createdAt: new Date().toISOString()
        }
      },
      success: true
    };
  }
}

class MockAnalyticsService implements AnalyticsService {
  async getDashboard() {
    await delay(800);
    return {
      data: {
        dashboard: {
          overview: {
            metrics: [
              {
                title: "总营收",
                value: "¥ 256,800",
                change: { value: 12.5, type: 'increase' },
                chartData: [45, 52, 38, 65, 72, 68, 80, 90],
                color: '#10b981',
                icon: "dollar-sign"
              },
              {
                title: "出租率",
                value: "92%",
                change: { value: 3.2, type: 'increase' },
                chartData: [85, 88, 90, 91, 92, 93, 94, 92],
                color: '#3b82f6',
                icon: "home"
              },
              {
                title: "新增租客",
                value: "28",
                change: { value: 8.1, type: 'increase' },
                chartData: [20, 22, 25, 28, 30, 32, 35, 28],
                color: '#f59e0b',
                icon: "users"
              },
              {
                title: "平均租金",
                value: "¥ 4,200",
                change: { value: 2.5, type: 'increase' },
                chartData: [3800, 3900, 4000, 4100, 4200, 4300, 4400, 4200],
                color: '#8b5cf6',
                icon: "trending-up"
              }
            ],
            charts: {
              revenue: [
                { x: '1月', y: 45000 },
                { x: '2月', y: 52000 },
                { x: '3月', y: 48000 },
                { x: '4月', y: 65000 },
                { x: '5月', y: 72000 },
                { x: '6月', y: 68000 }
              ],
              occupancy: [
                { label: '一室', value: 45, color: '#3b82f6' },
                { label: '两室', value: 32, color: '#10b981' },
                { label: '三室', value: 18, color: '#f59e0b' },
                { label: '其他', value: 5, color: '#8b5cf6' }
              ],
              regions: [
                { label: '朝阳区', value: 35, color: '#3b82f6' },
                { label: '海淀区', value: 28, color: '#10b981' },
                { label: '丰台区', value: 18, color: '#f59e0b' },
                { label: '东城区', value: 12, color: '#8b5cf6' },
                { label: '其他', value: 7, color: '#ef4444' }
              ]
            }
          }
        }
      },
      success: true
    };
  }

  async getTrendData(days = 30) {
    await delay(600);
    // Generate mock trend data
    const trendData = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      trendData.push({
        date: date.toISOString().split('T')[0],
        revenue: Math.floor(Math.random() * 5000) + 15000,
        viewings: Math.floor(Math.random() * 20) + 10,
        deals: Math.floor(Math.random() * 5) + 1
      });
    }
    return {
      data: { trend: trendData },
      success: true
    };
  }

  async getUserRetention(days = 30) {
    await delay(700);
    // Generate mock retention data
    const retentionData = [];
    for (let i = 0; i < Math.min(days, 30); i += 7) {
      retentionData.push({
        cohortDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        totalUsers: Math.floor(Math.random() * 50) + 10,
        retention: [
          { dayOffset: 1, retentionRate: Math.floor(Math.random() * 20) + 70 },
          { dayOffset: 3, retentionRate: Math.floor(Math.random() * 20) + 50 },
          { dayOffset: 7, retentionRate: Math.floor(Math.random() * 20) + 30 },
          { dayOffset: 14, retentionRate: Math.floor(Math.random() * 20) + 15 },
          { dayOffset: 30, retentionRate: Math.floor(Math.random() * 15) + 5 }
        ]
      });
    }
    return {
      data: { retention: retentionData },
      success: true
    };
  }

  async getRFMAnalysis() {
    await delay(800);
    // Generate mock RFM data
    const rfmData = [];
    for (let i = 1; i <= 20; i++) {
      rfmData.push({
        id: `user-${i}`,
        username: `用户${i}`,
        recency: Math.floor(Math.random() * 90) + 1,
        frequency: Math.floor(Math.random() * 10) + 1,
        monetary: Math.floor(Math.random() * 20000) + 5000,
        rScore: Math.floor(Math.random() * 5) + 1,
        fScore: Math.floor(Math.random() * 5) + 1,
        mScore: Math.floor(Math.random() * 5) + 1,
        totalScore: Math.floor(Math.random() * 15) + 3,
        segment: ['重要价值客户', '重要发展客户', '重要保持客户', '重要挽留客户', '一般价值客户', '一般发展客户', '一般保持客户', '一般挽留客户'][Math.floor(Math.random() * 8)]
      });
    }
    return {
      data: { rfm: rfmData },
      success: true
    };
  }

  async getPropertyAnalysis() {
    await delay(700);
    // Generate mock property analysis data
    return {
      data: {
        properties: {
          hotness: [
            { id: 'prop-1', title: '阳光花园 2-1-102', price: 3200, view_count: 120, contract_count: 3 },
            { id: 'prop-2', title: '现代城 3-2-501', price: 4500, view_count: 95, contract_count: 2 },
            { id: 'prop-3', title: '幸福里 1-3-201', price: 2800, view_count: 88, contract_count: 2 },
            { id: 'prop-4', title: '宜居园 4-2-302', price: 3500, view_count: 76, contract_count: 1 },
            { id: 'prop-5', title: '和谐社区 5-1-401', price: 3000, view_count: 65, contract_count: 1 }
          ],
          area: [
            { city: '北京', district: '朝阳区', property_count: 35, avg_price: 3800, rented_count: 32 },
            { city: '北京', district: '海淀区', property_count: 28, avg_price: 4200, rented_count: 26 },
            { city: '北京', district: '丰台区', property_count: 18, avg_price: 3200, rented_count: 15 },
            { city: '北京', district: '东城区', property_count: 12, avg_price: 4800, rented_count: 11 },
            { city: '北京', district: '西城区', property_count: 9, avg_price: 5200, rented_count: 8 }
          ],
          priceDistribution: [
            { price_range: '0-1000', count: 0 },
            { price_range: '1000-2000', count: 2 },
            { price_range: '2000-3000', count: 15 },
            { price_range: '3000-5000', count: 55 },
            { price_range: '5000+', count: 8 }
          ]
        }
      },
      success: true
    };
  }

  async getFinancialReport(startDate: string, endDate: string) {
    await delay(900);
    // Generate mock financial report data
    const reportData = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    let current = new Date(start);
    while (current <= end) {
      reportData.push({
        date: current.toISOString().split('T')[0],
        revenue: Math.floor(Math.random() * 5000) + 15000,
        expense: Math.floor(Math.random() * 3000) + 5000,
        profit: Math.floor(Math.random() * 2000) + 10000
      });
      current.setDate(current.getDate() + 1);
    }
    // Calculate summary
    const summary = reportData.reduce((acc, day) => {
      acc.total_revenue += day.revenue;
      acc.total_expense += day.expense;
      acc.total_profit += day.profit;
      return acc;
    }, { total_revenue: 0, total_expense: 0, total_profit: 0 });
    return {
      data: { report: { daily: reportData, summary } },
      success: true
    };
  }
}

class MockPaymentService implements PaymentService {
  async createOrder(params: { packageId?: string, amount: number, type: string }) {
    await delay(800);
    return {
      data: {
        order: {
          id: `order-${Date.now()}`,
          ...params,
          status: 'pending',
          createdAt: new Date().toISOString()
        },
        payUrl: 'https://example.com/pay'
      },
      success: true
    };
  }

  async getOrderStatus(orderId: string) {
    await delay(500);
    return {
      data: {
        status: 'success',
        order: {
          id: orderId,
          status: 'success',
          paidAt: new Date().toISOString()
        }
      },
      success: true
    };
  }

  async getPaymentHistory() {
    await delay(500);
    return {
      data: {
        orders: [
          {
            id: 'order-001',
            amount: 99,
            status: 'success',
            createdAt: '2023-01-01',
            paidAt: '2023-01-01'
          }
        ],
        pagination: { total: 1, page: 1, pageSize: 10 }
      },
      success: true
    };
  }

  async getStats() {
    await delay(500);
    return {
      data: {
        totalRevenue: 124500,
        pendingPayments: 15400,
        successfulPayments: 156,
        failedPayments: 8
      },
      success: true
    };
  }

  async listOrders() {
    await delay(500);
    return {
      data: [
        {
          orderId: 'order-001',
          tenantName: '张三',
          amount: 3200,
          paymentMethod: 'wechat',
          status: 'success',
          createdAt: '2023-10-01',
          paidAt: '2023-10-01'
        },
        {
          orderId: 'order-002',
          tenantName: '李四',
          amount: 2800,
          paymentMethod: 'alipay',
          status: 'pending',
          createdAt: '2023-10-02'
        }
      ],
      success: true
    };
  }

  async listRefunds() {
    await delay(500);
    return {
      data: [
        {
          refundId: 'refund-001',
          orderId: 'order-001',
          tenantName: '张三',
          amount: 3200,
          status: 'approved',
          createdAt: '2023-10-03'
        }
      ],
      success: true
    };
  }

  async createRefund(params: { orderId: string, amount: number, reason: string, description: string }) {
    await delay(800);
    return {
      data: {
        refundId: `refund-${Date.now()}`,
        ...params,
        status: 'pending',
        createdAt: new Date().toISOString()
      },
      success: true
    };
  }
}

class MockMerchantService implements MerchantService {
  async list(filter?: any): Promise<ApiResponse<Merchant[]>> {
    await delay(500);
    return { data: [...mockMerchants], success: true };
  }
  
  async get(id: string): Promise<ApiResponse<Merchant | null>> {
    await delay(300);
    const merchant = mockMerchants.find(m => m.id === id) || null;
    return { data: merchant, success: !!merchant };
  }
  
  async create(data: Partial<Merchant>): Promise<ApiResponse<Merchant>> {
    await delay(800);
    const newMerchant = { 
      ...data, 
      id: `M-${Date.now()}`,
      status: 'pending'
    } as Merchant;
    return { data: newMerchant, success: true };
  }
  
  async update(id: string, data: Partial<Merchant>): Promise<ApiResponse<Merchant>> {
    await delay(500);
    const merchant = mockMerchants.find(m => m.id === id);
    if (!merchant) {
      return { data: {} as Merchant, success: false, message: 'Merchant not found' };
    }
    return { data: { ...merchant, ...data }, success: true };
  }
  
  async delete(id: string): Promise<ApiResponse<boolean>> {
    await delay(500);
    return { data: true, success: true };
  }
  
  async updateStatus(id: string, status: string): Promise<ApiResponse<Merchant>> {
    await delay(500);
    const merchant = mockMerchants.find(m => m.id === id);
    if (!merchant) {
      return { data: {} as Merchant, success: false, message: 'Merchant not found' };
    }
    return { data: { ...merchant, status }, success: true };
  }
}

class ApiClient {
  dashboard: DashboardService;
  properties: PropertyService;
  tenants: TenantService;
  contracts: ContractService;
  finance: FinanceService;
  maintenance: MaintenanceService;
  iot: IoTService;
  marketing: MarketingService;
  user: UserService;
  subscription: SubscriptionService;
  payment: PaymentService;
  analytics: AnalyticsService;
  merchant: MerchantService;

  constructor() {
    if (config.isMockMode) {
      this.dashboard = new MockDashboardService();
      this.properties = new MockPropertyService();
      this.tenants = new MockTenantService();
      this.contracts = new MockContractService();
      this.finance = new MockFinanceService();
      this.maintenance = new MockMaintenanceService();
      this.iot = new MockIoTService();
      this.marketing = new MockMarketingService();
      this.user = new MockUserService();
      this.subscription = new MockSubscriptionService();
      this.payment = new MockPaymentService();
      this.analytics = new MockAnalyticsService();
      this.merchant = new MockMerchantService();
    } else {
      // Use real API services
      this.dashboard = realServices.dashboard;
      this.properties = realServices.properties;
      this.tenants = realServices.tenants;
      this.contracts = realServices.contracts;
      this.finance = realServices.finance;
      this.maintenance = realServices.maintenance;
      this.iot = realServices.iot;
      this.marketing = realServices.marketing;
      this.user = realServices.users;
      this.subscription = realServices.subscription;
      this.payment = realServices.payment;
      this.analytics = realServices.analytics;
      this.merchant = realServices.merchant || new MockMerchantService();
    }
  }
}

export const api = new ApiClient();

// Export real services directly if needed
export { realServices };
