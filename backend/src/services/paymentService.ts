// Mock crypto module for testing
const mockCrypto = {
  createHash: (algorithm: string) => ({
    update: (data: string) => ({
      digest: (encoding: string) => {
        // Simple mock hashing for testing
        return Buffer.from(data).toString('hex');
      }
    })
  }),
  randomBytes: (size: number, callback: (err: null | Error, buf: Buffer) => void) => {
    callback(null, Buffer.alloc(size));
  }
};

// Mock axios for testing
const mockAxios = {
  post: async (url: string, data: any, config?: any) => ({
    data: `<xml><return_code><![CDATA[SUCCESS]]></return_code><result_code><![CDATA[SUCCESS]]></result_code></xml>`
  })
};

// Mock OperationalError
class MockOperationalError extends Error {
  statusCode: number;
  
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'OperationalError';
  }
}

// Mock Bill interface
export interface Bill {
  id: string;
  orderId: string;
  amount: number;
  description: string;
  createdAt: Date;
  type: string; // 添加type属性以修复错误
}

// Mock Transaction interface
export interface Transaction {
  id: string;
  billId: string;
  amount: number;
  status: string;
}

// --- Payment Provider Interfaces ---

export interface PaymentProvider {
  createOrder(params: CreateOrderParams): Promise<PaymentOrder>;
  queryOrder(orderId: string): Promise<PaymentStatus>;
  verifyCallback(data: any): Promise<boolean>;
}

export interface CreateOrderParams {
  orderId: string;
  amount: number;
  description: string;
  notifyUrl: string;
  returnUrl?: string;
  openid?: string; // For WeChat
}

export interface PaymentOrder {
  orderId: string;
  paymentUrl?: string;
  qrCode?: string;
  params?: any; // For frontend payment SDK
}

export interface PaymentStatus {
  orderId: string;
  status: 'pending' | 'success' | 'failed' | 'cancelled';
  paidAmount?: number;
  paidAt?: Date;
  transactionId?: string;
}

// --- Mock Payment Provider (for development) ---

class MockPaymentProvider implements PaymentProvider {
  async createOrder(params: CreateOrderParams): Promise<PaymentOrder> {
    // Mock delay to simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      orderId: params.orderId,
      paymentUrl: `https://mock-payment.example.com/pay/${params.orderId}`,
      qrCode: `data:image/png;base64,mock-qr-code-for-${params.orderId}`,
      params: {
        mock: true,
        amount: params.amount,
        description: params.description
      }
    };
  }

  async queryOrder(orderId: string): Promise<PaymentStatus> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock: randomly return success or pending for demo
    const isSuccessful = Math.random() > 0.3;
    
    return {
      orderId,
      status: isSuccessful ? 'success' : 'pending',
      paidAmount: isSuccessful ? 1000 : undefined,
      paidAt: isSuccessful ? new Date() : undefined,
      transactionId: isSuccessful ? `TXN_${orderId}_${Date.now()}` : undefined
    };
  }

  async verifyCallback(data: any): Promise<boolean> {
    // Mock verification
    return data && data.orderId && data.status === 'success';
  }
}

// --- WeChat Pay Provider (enhanced implementation) ---

// WeChatPayProvider is now a mock version that extends MockPaymentProvider
class WeChatPayProvider extends MockPaymentProvider {
  constructor(appId: string, mchId: string, apiKey: string) {
    super();
    console.log(`WeChatPayProvider initialized with appId: ${appId}`);
  }

  // All methods are inherited from MockPaymentProvider
}

// --- Alipay Provider (mock version) ---
class AlipayProvider extends MockPaymentProvider {
  constructor(appId: string, privateKey: string, publicKey: string) {
    super();
    console.log(`AlipayProvider initialized with appId: ${appId}`);
  }

  // All methods are inherited from MockPaymentProvider
}

// --- Payment Service ---

export class PaymentService {
  private providers: Map<string, PaymentProvider>;
  private mockProvider: MockPaymentProvider;

  constructor() {
    this.providers = new Map();
    this.mockProvider = new MockPaymentProvider();
    
    // Initialize providers - only use mock for development
    this.initializeProviders();
  }

  private initializeProviders() {
    // Only use mock provider for development
    this.providers.set('mock', this.mockProvider);
    
    // Also map 'wechat' and 'alipay' to mock for development/testing
    this.providers.set('wechat', this.mockProvider);
    this.providers.set('alipay', this.mockProvider);
    
    console.log('Payment Service initialized with mock providers only');
  }

  getProvider(method: string): PaymentProvider {
    const provider = this.providers.get(method) || this.mockProvider;
    return provider;
  }

  async createPayment(bill: Bill, method: 'wechat' | 'alipay' | 'mock', openid?: string): Promise<PaymentOrder> {
    const provider = this.getProvider(method);
    
    const params: CreateOrderParams = {
      orderId: `BILL_${bill.id}_${Date.now()}`,
      amount: Math.round(bill.amount * 100), // Convert to cents
      description: bill.description || `账单支付 - ${bill.type}`,
      notifyUrl: `${process.env.API_BASE_URL}/api/v1/payments/notify/${method}`,
      returnUrl: `${process.env.FRONTEND_URL}/payment/success`,
      openid
    };

    return provider.createOrder(params);
  }

  async queryPaymentStatus(orderId: string, method: string): Promise<PaymentStatus> {
    const provider = this.getProvider(method);
    return provider.queryOrder(orderId);
  }

  async verifyCallback(method: string, data: any): Promise<boolean> {
    const provider = this.getProvider(method);
    return provider.verifyCallback(data);
  }

  getAvailableMethods(): string[] {
    return Array.from(this.providers.keys());
  }
}

// Export singleton instance
export const paymentService = new PaymentService();

// --- Payment Transaction Types ---

export interface PaymentTransaction {
  id: string;
  billId: string;
  orderId: string;
  amount: number;
  method: string;
  status: 'pending' | 'success' | 'failed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  paidAt?: Date;
  transactionId?: string;
  failureReason?: string;
}