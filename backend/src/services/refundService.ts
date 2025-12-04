import { OperationalError } from '../middleware/errorHandler';

// 定义所需的接口和类型
export type RefundStatus = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';

export interface Transaction {
  id: string;
  amount: number;
  status: string;
  refundedAmount: number;
  billId?: string;
  createdAt: Date;
  updatedAt: Date;
  bill?: {
    billNumber: string;
    amount: number;
    type: string;
  };
}

export interface Refund {
  id: string;
  transactionId: string;
  refundNo: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  createdBy: string;
  refundTransactionId?: string | null;
  failedReason?: string | null;
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  transaction?: Transaction;
}

interface RefundCreateParams {
  transactionId: string;
  amount: number;
  reason: string;
  operatorId?: string;
}

interface RefundResult {
  refund: Refund;
  transaction: Transaction;
}

export class RefundService {
  // 使用内存中的mock数据
  private mockRefunds: Refund[] = [];
  private mockTransactions: Transaction[] = [];

  constructor() {
    // 初始化mock数据
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // 创建一些示例交易数据
    const mockTransactions: Transaction[] = [
      {
        id: 'trans1',
        amount: 1500,
        status: 'SUCCESS',
        refundedAmount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        bill: {
          billNumber: 'BILL001',
          amount: 1500,
          type: 'RENT'
        }
      },
      {
        id: 'trans2',
        amount: 2000,
        status: 'SUCCESS',
        refundedAmount: 500,
        createdAt: new Date(),
        updatedAt: new Date(),
        bill: {
          billNumber: 'BILL002',
          amount: 2000,
          type: 'RENT'
        }
      }
    ];
    this.mockTransactions.push(...mockTransactions);
  }

  /**
   * 创建退款申请 - Mock版本
   */
  async createRefund(transactionId: string, amount: number, reason: string, operatorId?: string): Promise<RefundResult> {
    try {
      // 验证交易是否存在且可退款
      const transaction = this.mockTransactions.find(t => t.id === transactionId);

      if (!transaction) {
        throw new OperationalError(404, '交易记录不存在');
      }

      if (transaction.status !== 'SUCCESS') {
        throw new OperationalError(400, '只有成功的交易才能申请退款');
      }

      if (transaction.refundedAmount + amount > transaction.amount) {
        throw new OperationalError(400, '退款金额不能超过可退款金额');
      }

      // 检查是否已有正在处理的退款
      const existingRefund = this.mockRefunds.find(
        r => r.transactionId === transactionId && 
        (r.status === 'PENDING' || r.status === 'PROCESSING')
      );

      if (existingRefund) {
        throw new OperationalError(400, '该交易已有正在处理的退款申请');
      }

      // 生成退款单号
      const refundNo = `RF${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

      // 创建退款记录
      const refund: Refund = {
        id: `refund_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        transactionId,
        refundNo,
        amount,
        reason,
        status: 'PENDING',
        createdBy: operatorId || 'system',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // 保存到mock数据
      this.mockRefunds.push(refund);

      return { refund, transaction };

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('创建退款申请错误:', error);
      throw new OperationalError(500, '创建退款申请失败');
    }
  }

  /**
   * 查询退款状态 - Mock版本
   */
  async queryRefundStatus(refundId: string) {
    try {
      // 查找退款记录
      const refund = this.mockRefunds.find(r => r.id === refundId);

      if (!refund) {
        throw new OperationalError(404, '退款记录不存在');
      }

      // 添加交易信息
      const transaction = this.mockTransactions.find(t => t.id === refund.transactionId);
      if (transaction) {
        refund.transaction = transaction;
      }

      return refund;
    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('查询退款状态错误:', error);
      throw new OperationalError(500, '查询退款状态失败');
    }
  }

  /**
   * 处理退款回调 - Mock版本
   */
  async handleRefundCallback(paymentMethod: string, callbackData: any): Promise<void> {
    try {
      // 根据支付方式处理退款回调
      switch (paymentMethod) {
        case 'wechat':
          await this.handleWeChatRefundCallback(callbackData);
          break;
        case 'alipay':
          await this.handleAlipayRefundCallback(callbackData);
          break;
        default:
          throw new OperationalError(400, '不支持的支付方式');
      }
    } catch (error) {
      console.error('处理退款回调错误:', error);
      throw new OperationalError(500, '处理退款回调失败');
    }
  }

  /**
   * 处理微信退款回调 - Mock版本
   */
  private async handleWeChatRefundCallback(callbackData: any): Promise<void> {
    try {
      // 验证回调数据
      if (!callbackData || !callbackData.out_refund_no) {
        throw new OperationalError(400, '无效的微信退款回调数据');
      }

      const refundNo = callbackData.out_refund_no;
      const refundStatus = callbackData.refund_status;

      // 查找退款记录
      const refundIndex = this.mockRefunds.findIndex(r => r.refundNo === refundNo);
      
      if (refundIndex === -1) {
        throw new OperationalError(404, '退款记录不存在');
      }

      const refund = this.mockRefunds[refundIndex];
      // 查找交易记录
      const transaction = this.mockTransactions.find(t => t.id === refund.transactionId);
      
      if (!transaction) {
        throw new OperationalError(404, '交易记录不存在');
      }

      // 更新退款状态
      let status: RefundStatus = 'FAILED';
      let refundTransactionId: string | null = null;
      let failedReason: string | null = null;

      switch (refundStatus) {
        case 'SUCCESS':
          status = 'SUCCESS';
          refundTransactionId = callbackData.refund_id;
          
          // 更新交易记录的已退款金额
          transaction.refundedAmount += refund.amount;
          transaction.status = refund.amount >= transaction.amount ? 'REFUNDED' : 'SUCCESS';
          transaction.updatedAt = new Date();
          break;
        case 'FAIL':
          status = 'FAILED';
          failedReason = callbackData.err_code_des || '退款失败';
          break;
        case 'PROCESSING':
          status = 'PROCESSING';
          break;
        case 'CHANGE':
          status = 'FAILED';
          failedReason = '退款到银行发现用户的卡作废或者冻结了';
          break;
        default:
          status = 'FAILED';
          failedReason = '未知的退款状态';
      }

      // 更新退款记录
      this.mockRefunds[refundIndex] = {
        ...refund,
        status,
        refundTransactionId,
        failedReason,
        completedAt: status === 'SUCCESS' ? new Date() : undefined,
        updatedAt: new Date()
      };

      console.log(`微信退款回调处理完成: 退款单号 ${refundNo}, 状态 ${status}`);

    } catch (error) {
      console.error('处理微信退款回调错误:', error);
      throw error;
    }
  }

  /**
   * 处理支付宝退款回调 - Mock版本
   */
  private async handleAlipayRefundCallback(callbackData: any): Promise<void> {
    try {
      // 验证回调数据
      if (!callbackData || !callbackData.out_biz_no) {
        throw new OperationalError(400, '无效的支付宝退款回调数据');
      }

      const refundNo = callbackData.out_biz_no;
      const refundStatus = callbackData.refund_status;

      // 查找退款记录
      const refundIndex = this.mockRefunds.findIndex(r => r.refundNo === refundNo);
      
      if (refundIndex === -1) {
        throw new OperationalError(404, '退款记录不存在');
      }

      const refund = this.mockRefunds[refundIndex];
      // 查找交易记录
      const transaction = this.mockTransactions.find(t => t.id === refund.transactionId);
      
      if (!transaction) {
        throw new OperationalError(404, '交易记录不存在');
      }

      // 更新退款状态
      let status: RefundStatus = 'FAILED';
      let refundTransactionId: string | null = null;
      let failedReason: string | null = null;

      switch (refundStatus) {
        case 'REFUND_SUCCESS':
          status = 'SUCCESS';
          refundTransactionId = callbackData.trade_no;
          
          // 更新交易记录的已退款金额
          transaction.refundedAmount += refund.amount;
          transaction.status = refund.amount >= transaction.amount ? 'REFUNDED' : 'SUCCESS';
          transaction.updatedAt = new Date();
          break;
        case 'REFUND_FAIL':
          status = 'FAILED';
          failedReason = callbackData.error_message || '退款失败';
          break;
        default:
          status = 'FAILED';
          failedReason = '未知的退款状态';
      }

      // 更新退款记录
      this.mockRefunds[refundIndex] = {
        ...refund,
        status,
        refundTransactionId,
        failedReason,
        completedAt: status === 'SUCCESS' ? new Date() : undefined,
        updatedAt: new Date()
      };

      console.log(`支付宝退款回调处理完成: 退款单号 ${refundNo}, 状态 ${status}`);

    } catch (error) {
      console.error('处理支付宝退款回调错误:', error);
      throw error;
    }
  }

  /**
   * 获取退款列表 - Mock版本
   */
  async getRefunds(page: number = 1, pageSize: number = 20, filters?: {
    status?: RefundStatus;
    startDate?: Date;
    endDate?: Date;
    transactionId?: string;
  }) {
    try {
      // 应用过滤条件
      let filteredRefunds = [...this.mockRefunds];
      
      if (filters) {
        if (filters.status) {
          filteredRefunds = filteredRefunds.filter(r => r.status === filters.status);
        }
        if (filters.transactionId) {
          filteredRefunds = filteredRefunds.filter(r => r.transactionId === filters.transactionId);
        }
        if (filters.startDate && filters.endDate) {
          filteredRefunds = filteredRefunds.filter(r => {
            const createdAt = r.createdAt || new Date(0);
            return createdAt >= filters.startDate! && createdAt <= filters.endDate!;
          });
        }
      }

      // 按创建时间降序排序
      filteredRefunds.sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });

      // 分页处理
      const skip = (page - 1) * pageSize;
      const total = filteredRefunds.length;
      const paginatedRefunds = filteredRefunds.slice(skip, skip + pageSize);

      // 添加交易和账单信息
      const refundsWithDetails = paginatedRefunds.map(refund => {
        const transaction = this.mockTransactions.find(t => t.id === refund.transactionId);
        return {
          ...refund,
          transaction: transaction ? {
            ...transaction,
            bill: transaction.bill ? {
              billNumber: transaction.bill.billNumber,
              amount: transaction.bill.amount,
              type: transaction.bill.type
            } : null
          } : null
        };
      });

      return {
        refunds: refundsWithDetails,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      };
    } catch (error) {
      console.error('获取退款列表错误:', error);
      throw new OperationalError(500, '获取退款列表失败');
    }
  }

  /**
   * 取消退款申请 - Mock版本
   */
  async cancelRefund(refundId: string, operatorId: string): Promise<Refund> {
    try {
      const refundIndex = this.mockRefunds.findIndex(r => r.id === refundId);

      if (refundIndex === -1) {
        throw new OperationalError(404, '退款记录不存在');
      }

      const refund = this.mockRefunds[refundIndex];

      if (refund.status !== 'PENDING') {
        throw new OperationalError(400, '只有待处理的退款申请才能取消');
      }

      // 更新退款状态
      const updatedRefund = {
        ...refund,
        status: 'CANCELLED' as RefundStatus,
        failedReason: '用户取消退款申请',
        updatedAt: new Date()
      };

      this.mockRefunds[refundIndex] = updatedRefund;

      return updatedRefund;
    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('取消退款申请错误:', error);
      throw new OperationalError(500, '取消退款申请失败');
    }
  }

  /**
   * 获取退款统计 - Mock版本
   */
  async getRefundStatistics(startDate?: Date, endDate?: Date) {
    try {
      // 过滤数据
      let filteredRefunds = [...this.mockRefunds];
      
      if (startDate && endDate) {
        filteredRefunds = filteredRefunds.filter(r => {
          const createdAt = r.createdAt || new Date(0);
          return createdAt >= startDate && createdAt <= endDate;
        });
      }

      // 手动分组统计
      const groupedStats: any[] = [];
      const groups = new Map<string, { count: number; amount: number }>();
      
      filteredRefunds.forEach(refund => {
        const status = refund.status;
        if (groups.has(status)) {
          const stats = groups.get(status)!;
          stats.count++;
          stats.amount += refund.amount;
        } else {
          groups.set(status, { count: 1, amount: refund.amount });
        }
      });
      
      // 转换为需要的格式
      groups.forEach((value, key) => {
        groupedStats.push({
          status: key,
          _count: { id: value.count },
          _sum: { amount: value.amount }
        });
      });

      return groupedStats;
    } catch (error) {
      console.error('获取退款统计错误:', error);
      throw new OperationalError(500, '获取退款统计失败');
    }
  }
}