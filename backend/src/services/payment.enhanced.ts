/**
 * 增强版支付服务（Mock版本）
 * 支持微信支付、支付宝支付、退款、对账等完整功能的模拟实现
 */

// Mock logger service
const logger = {
  info: (message: string, data?: any) => console.log(`INFO: ${message}`, data),
  error: (message: string, error?: any) => console.error(`ERROR: ${message}`, error)
};

// Mock crypto module
const crypto = {
  createHash: (algorithm: string) => ({
    update: (data: string, encoding: string) => ({
      digest: (encoding: string) => 'mock_hash_' + data.substring(0, 10)
    })
  }),
  randomBytes: (size: number) => ({
    toString: (encoding: string) => 'mock_nonce_' + Math.random().toString(36).substring(2, 15)
  }),
  createSign: (algorithm: string) => ({
    update: (data: string, encoding: string) => ({
      sign: (privateKey: string, encoding: string) => 'mock_signature_' + data.substring(0, 10)
    })
  }),
  createVerify: (algorithm: string) => ({
    update: (data: string, encoding: string) => ({
      verify: (publicKey: string, signature: string, encoding: string) => true
    })
  })
};

// Mock data storage
interface MockPaymentOrder {
  orderId: string;
  amount: number;
  description: string;
  userId: string;
  paymentMethod: 'wechat' | 'alipay';
  paymentType: 'jsapi' | 'native' | 'wap' | 'app';
  status: 'pending' | 'success' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

interface MockRefundOrder {
  refundId: string;
  orderId: string;
  amount: number;
  reason: string;
  status: 'processing' | 'success' | 'failed';
  createdAt: Date;
}

const mockPaymentOrders: MockPaymentOrder[] = [];
const mockRefundOrders: MockRefundOrder[] = [];

// ==================== 支付接口定义 ====================

export interface PaymentConfig {
  appId: string;
  mchId: string;
  apiKey: string;
  notifyUrl: string;
  certPath?: string;
  keyPath?: string;
}

export interface CreatePaymentParams {
  orderId: string;
  amount: number;
  description: string;
  userId: string;
  openid?: string; // 微信支付必需
  returnUrl?: string; // 支付宝支付必需
  clientIp?: string;
  attach?: string; // 附加数据
}

export interface PaymentResult {
  success: boolean;
  orderId: string;
  paymentUrl?: string;
  qrCode?: string;
  prepayId?: string;
  params?: any;
  message?: string;
}

export interface RefundParams {
  orderId: string;
  refundId: string;
  totalAmount: number;
  refundAmount: number;
  reason: string;
}

export interface RefundResult {
  success: boolean;
  refundId: string;
  status: 'processing' | 'success' | 'failed';
  message?: string;
}

// ==================== 微信支付服务（Mock版本） ====================

export class WeChatPayService {
  private config: PaymentConfig;

  constructor(config: PaymentConfig) {
    this.config = config;
  }

  /**
   * 生成微信支付签名（Mock版本）
   */
  private generateSign(params: Record<string, any>): string {
    // Mock签名生成逻辑
    return 'mock_wechat_sign';
  }

  /**
   * 验证微信支付回调签名（Mock版本）
   */
  verifySign(params: Record<string, any>): boolean {
    // Mock签名验证，始终返回true
    return true;
  }

  /**
   * JSAPI支付（小程序/公众号）- Mock版本
   */
  async createJSAPIPayment(params: CreatePaymentParams): Promise<PaymentResult> {
    try {
      // 记录支付订单到mock数据中
      mockPaymentOrders.push({
        orderId: params.orderId,
        amount: params.amount,
        description: params.description,
        userId: params.userId,
        paymentMethod: 'wechat',
        paymentType: 'jsapi',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // 生成Mock的支付参数
      const prepayId = `wx20_${params.orderId.substring(0, 10)}`;
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const nonceStr = `mock_nonce_${Math.random().toString(36).substring(2, 15)}`;

      const payParams = {
        appId: this.config.appId,
        timeStamp: timestamp,
        nonceStr: nonceStr,
        package: `prepay_id=${prepayId}`,
        signType: 'MD5',
        paySign: 'mock_pay_sign_' + params.orderId
      };

      logger.info('✅ 微信支付订单创建成功', { orderId: params.orderId });

      return {
        success: true,
        orderId: params.orderId,
        prepayId: prepayId,
        params: payParams
      };
    } catch (error) {
      logger.error('❌ 微信支付异常:', error);
      return {
        success: false,
        orderId: params.orderId,
        message: '支付服务异常'
      };
    }
  }

  /**
   * Native支付（扫码支付）- Mock版本
   */
  async createNativePayment(params: CreatePaymentParams): Promise<PaymentResult> {
    try {
      // 记录支付订单到mock数据中
      mockPaymentOrders.push({
        orderId: params.orderId,
        amount: params.amount,
        description: params.description,
        userId: params.userId,
        paymentMethod: 'wechat',
        paymentType: 'native',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // 生成Mock的二维码链接
      const qrCode = `weixin://wxpay/bizpayurl?pr=${params.orderId}`;

      return {
        success: true,
        orderId: params.orderId,
        qrCode: qrCode
      };
    } catch (error) {
      logger.error('❌ 微信Native支付异常:', error);
      return {
        success: false,
        orderId: params.orderId,
        message: '支付服务异常'
      };
    }
  }

  /**
   * 查询订单状态 - Mock版本
   */
  async queryOrder(orderId: string): Promise<any> {
    try {
      const order = mockPaymentOrders.find(o => o.orderId === orderId);
      
      if (order) {
        return {
          return_code: 'SUCCESS',
          result_code: 'SUCCESS',
          out_trade_no: order.orderId,
          total_fee: Math.round(order.amount * 100),
          trade_state: order.status === 'success' ? 'SUCCESS' : 'NOTPAY',
          trade_state_desc: order.status === 'success' ? '支付成功' : '未支付'
        };
      }

      // 订单不存在的情况
      return {
        return_code: 'SUCCESS',
        result_code: 'FAIL',
        err_code: 'ORDERNOTEXIST',
        err_code_des: '订单不存在'
      };
    } catch (error) {
      logger.error('❌ 查询微信订单失败:', error);
      throw error;
    }
  }

  /**
   * 申请退款 - Mock版本
   */
  async refund(params: RefundParams): Promise<RefundResult> {
    try {
      // 验证订单是否存在
      const order = mockPaymentOrders.find(o => o.orderId === params.orderId);
      if (!order) {
        return {
          success: false,
          refundId: params.refundId,
          status: 'failed',
          message: '订单不存在'
        };
      }

      // 记录退款订单
      mockRefundOrders.push({
        refundId: params.refundId,
        orderId: params.orderId,
        amount: params.refundAmount,
        reason: params.reason,
        status: 'processing',
        createdAt: new Date()
      });

      return {
        success: true,
        refundId: params.refundId,
        status: 'processing'
      };
    } catch (error) {
      logger.error('❌ 微信退款异常:', error);
      return {
        success: false,
        refundId: params.refundId,
        status: 'failed',
        message: '退款服务异常'
      };
    }
  }
}

// ==================== 支付宝支付服务（Mock版本） ====================

export class AlipayService {
  private config: PaymentConfig;

  constructor(config: PaymentConfig) {
    this.config = config;
  }

  /**
   * 生成支付宝签名（Mock版本）
   */
  private generateSign(params: Record<string, any>): string {
    // Mock签名生成逻辑
    return 'mock_alipay_sign';
  }

  /**
   * 验证支付宝回调签名（Mock版本）
   */
  verifySign(params: Record<string, any>, sign: string): boolean {
    // Mock签名验证，始终返回true
    return true;
  }

  /**
   * 手机网站支付 - Mock版本
   */
  async createWapPayment(params: CreatePaymentParams): Promise<PaymentResult> {
    try {
      // 记录支付订单到mock数据中
      mockPaymentOrders.push({
        orderId: params.orderId,
        amount: params.amount,
        description: params.description,
        userId: params.userId,
        paymentMethod: 'alipay',
        paymentType: 'wap',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // 生成Mock的支付URL
      const paymentUrl = `https://openapi.alipaydev.com/gateway.do?app_id=${this.config.appId}&out_trade_no=${params.orderId}&total_amount=${params.amount.toFixed(2)}&subject=${encodeURIComponent(params.description)}&return_url=${encodeURIComponent(params.returnUrl || '')}`;

      logger.info('✅ 支付宝订单创建成功', { orderId: params.orderId });

      return {
        success: true,
        orderId: params.orderId,
        paymentUrl: paymentUrl
      };
    } catch (error) {
      logger.error('❌ 支付宝支付异常:', error);
      return {
        success: false,
        orderId: params.orderId,
        message: '支付服务异常'
      };
    }
  }

  /**
   * APP支付 - Mock版本
   */
  async createAppPayment(params: CreatePaymentParams): Promise<PaymentResult> {
    try {
      // 记录支付订单到mock数据中
      mockPaymentOrders.push({
        orderId: params.orderId,
        amount: params.amount,
        description: params.description,
        userId: params.userId,
        paymentMethod: 'alipay',
        paymentType: 'app',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // 生成Mock的订单参数字符串
      const orderString = `app_id=${this.config.appId}&biz_content={"out_trade_no":"${params.orderId}","total_amount":"${params.amount.toFixed(2)}","subject":"${params.description}","product_code":"QUICK_MSECURITY_PAY"}&charset=utf-8&format=JSON&method=alipay.trade.app.pay&sign=mock_sign_${params.orderId}&sign_type=RSA2&timestamp=${new Date().toISOString().replace('T', ' ').substring(0, 19)}&version=1.0`;

      return {
        success: true,
        orderId: params.orderId,
        params: orderString
      };
    } catch (error) {
      logger.error('❌ 支付宝APP支付异常:', error);
      return {
        success: false,
        orderId: params.orderId,
        message: '支付服务异常'
      };
    }
  }

  /**
   * 查询订单状态 - Mock版本
   */
  async queryOrder(orderId: string): Promise<any> {
    try {
      const order = mockPaymentOrders.find(o => o.orderId === orderId);
      
      if (order) {
        return {
          alipay_trade_query_response: {
            code: '10000',
            msg: 'Success',
            out_trade_no: order.orderId,
            total_amount: order.amount.toFixed(2),
            trade_status: order.status === 'success' ? 'TRADE_SUCCESS' : 'WAIT_BUYER_PAY'
          },
          sign: 'mock_sign'
        };
      }

      // 订单不存在的情况
      return {
        alipay_trade_query_response: {
          code: '40004',
          msg: 'Business Failed',
          sub_code: 'ACQ.TRADE_NOT_EXIST',
          sub_msg: '交易不存在'
        },
        sign: 'mock_sign'
      };
    } catch (error) {
      logger.error('❌ 查询支付宝订单失败:', error);
      throw error;
    }
  }

  /**
   * 申请退款 - Mock版本
   */
  async refund(params: RefundParams): Promise<RefundResult> {
    try {
      // 验证订单是否存在
      const order = mockPaymentOrders.find(o => o.orderId === params.orderId);
      if (!order) {
        return {
          success: false,
          refundId: params.refundId,
          status: 'failed',
          message: '订单不存在'
        };
      }

      // 记录退款订单
      mockRefundOrders.push({
        refundId: params.refundId,
        orderId: params.orderId,
        amount: params.refundAmount,
        reason: params.reason,
        status: 'processing',
        createdAt: new Date()
      });

      return {
        success: true,
        refundId: params.refundId,
        status: 'processing'
      };
    } catch (error) {
      logger.error('❌ 支付宝退款异常:', error);
      return {
        success: false,
        refundId: params.refundId,
        status: 'failed',
        message: '退款服务异常'
      };
    }
  }
}

// ==================== 统一支付服务（Mock版本） ====================

export class UnifiedPaymentService {
  private wechatPay: WeChatPayService;
  private alipay: AlipayService;

  constructor() {
    // 初始化微信支付（使用Mock配置）
    this.wechatPay = new WeChatPayService({
      appId: 'mock_wechat_app_id',
      mchId: 'mock_wechat_mch_id',
      apiKey: 'mock_wechat_api_key',
      notifyUrl: 'http://localhost:3000/api/payments/wechat/notify'
    });

    // 初始化支付宝（使用Mock配置）
    this.alipay = new AlipayService({
      appId: 'mock_alipay_app_id',
      mchId: '',
      apiKey: 'mock_alipay_private_key',
      notifyUrl: 'http://localhost:3000/api/payments/alipay/notify'
    });
  }

  /**
   * 创建支付订单 - Mock版本
   */
  async createPayment(
    paymentMethod: 'wechat' | 'alipay',
    paymentType: 'jsapi' | 'native' | 'wap' | 'app',
    params: CreatePaymentParams
  ): Promise<PaymentResult> {
    try {
      // 记录日志
      logger.info(`创建支付订单: 方式=${paymentMethod}, 类型=${paymentType}, 订单ID=${params.orderId}`);

      if (paymentMethod === 'wechat') {
        if (paymentType === 'jsapi') {
          return await this.wechatPay.createJSAPIPayment(params);
        } else if (paymentType === 'native') {
          return await this.wechatPay.createNativePayment(params);
        }
      } else if (paymentMethod === 'alipay') {
        if (paymentType === 'wap') {
          return await this.alipay.createWapPayment(params);
        } else if (paymentType === 'app') {
          return await this.alipay.createAppPayment(params);
        }
      }

      return {
        success: false,
        orderId: params.orderId,
        message: '不支持的支付方式'
      };
    } catch (error) {
      logger.error('❌ 创建支付订单失败:', error);
      return {
        success: false,
        orderId: params.orderId,
        message: '支付服务异常'
      };
    }
  }

  /**
   * 查询订单 - Mock版本
   */
  async queryOrder(paymentMethod: 'wechat' | 'alipay', orderId: string): Promise<any> {
    logger.info(`查询支付订单: 方式=${paymentMethod}, 订单ID=${orderId}`);
    
    if (paymentMethod === 'wechat') {
      return await this.wechatPay.queryOrder(orderId);
    } else {
      return await this.alipay.queryOrder(orderId);
    }
  }

  /**
   * 申请退款 - Mock版本
   */
  async refund(
    paymentMethod: 'wechat' | 'alipay',
    params: RefundParams
  ): Promise<RefundResult> {
    logger.info(`申请退款: 方式=${paymentMethod}, 退款ID=${params.refundId}`);
    
    if (paymentMethod === 'wechat') {
      return await this.wechatPay.refund(params);
    } else {
      return await this.alipay.refund(params);
    }
  }

  /**
   * Mock工具方法: 模拟支付成功
   */
  async mockPaymentSuccess(orderId: string): Promise<boolean> {
    const order = mockPaymentOrders.find(o => o.orderId === orderId);
    if (order) {
      order.status = 'success';
      order.updatedAt = new Date();
      logger.info(`✅ 模拟支付成功: 订单ID=${orderId}`);
      return true;
    }
    return false;
  }

  /**
   * Mock工具方法: 模拟退款成功
   */
  async mockRefundSuccess(refundId: string): Promise<boolean> {
    const refund = mockRefundOrders.find(r => r.refundId === refundId);
    if (refund) {
      refund.status = 'success';
      logger.info(`✅ 模拟退款成功: 退款ID=${refundId}`);
      return true;
    }
    return false;
  }

  /**
   * Mock工具方法: 获取所有支付订单
   */
  getPaymentOrders(): MockPaymentOrder[] {
    return [...mockPaymentOrders];
  }

  /**
   * Mock工具方法: 获取所有退款订单
   */
  getRefundOrders(): MockRefundOrder[] {
    return [...mockRefundOrders];
  }
}

export default new UnifiedPaymentService();
