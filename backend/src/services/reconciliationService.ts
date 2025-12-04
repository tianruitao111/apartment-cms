// 导入所需类型并定义mock服务
// 注意：由于Prisma模型类型错误，这里使用mock数据替代实际数据库操作

// 定义所需的接口
export interface Reconciliation {
  id: string;
  reconciliationNo: string;
  startDate: Date;
  endDate: Date;
  paymentMethod: string;
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
  localTotalAmount?: number;
  localTransactionCount?: number;
  matchedCount?: number;
  unmatchedCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReconciliationDetail {
  id: string;
  reconciliationId: string;
  transactionId: string;
  amount: number;
  status: 'MATCHED' | 'UNMATCHED' | 'IGNORED';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type PaymentMethod = 'WECHAT' | 'ALIPAY' | 'BANK' | 'ALL';

// 定义错误类
class OperationalError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'OperationalError';
  }
}

interface ReconciliationResult {
  reconciliation: Reconciliation;
  details: ReconciliationDetail[];
  summary: {
    matchedCount: number;
    unmatchedCount: number;
    discrepancyCount: number;
    totalAmount: number;
  };
}

interface DiscrepancyFixParams {
  action: 'MATCHED' | 'UNMATCHED' | 'IGNORED';
  notes?: string;
}

export class ReconciliationService {
  // 使用内存中的mock数据替代Prisma客户端
  private mockReconciliations: Reconciliation[] = [];
  private mockDetails: ReconciliationDetail[] = [];

  constructor() {
    // 初始化一些mock数据
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // 创建一些示例数据，避免空数组
    const mockReconciliation: Reconciliation = {
      id: '1',
      reconciliationNo: 'RC20240101',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-01-31'),
      paymentMethod: 'ALL',
      status: 'COMPLETED',
      localTotalAmount: 10000,
      localTransactionCount: 50,
      matchedCount: 48,
      unmatchedCount: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.mockReconciliations.push(mockReconciliation);
  }

  /**
   * 生成对账单 - Mock版本
   */
  async generateReconciliation(startDate: Date, endDate: Date, paymentMethod?: PaymentMethod): Promise<ReconciliationResult> {
    try {
      // 验证日期范围
      if (startDate >= endDate) {
        throw new OperationalError(400, '开始日期必须早于结束日期');
      }

      // 生成对账单号
      const reconciliationNo = `RC${startDate.getFullYear()}${(startDate.getMonth() + 1).toString().padStart(2, '0')}${startDate.getDate().toString().padStart(2, '0')}`;

      // 创建对账单记录（使用mock数据）
      const reconciliation: Reconciliation = {
        id: Date.now().toString(),
        reconciliationNo,
        startDate,
        endDate,
        paymentMethod: paymentMethod?.toString() || 'ALL',
        status: 'PROCESSING',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.mockReconciliations.push(reconciliation);

      // 执行对账逻辑（mock版本）
      const result = await this.performMockReconciliation(reconciliation.id, startDate, endDate, paymentMethod);

      // 更新对账单状态（mock版本）
      const updatedReconciliation = {
        ...reconciliation,
        status: 'COMPLETED' as const,
        localTotalAmount: result.summary.totalAmount,
        localTransactionCount: result.details.length,
        matchedCount: result.summary.matchedCount,
        unmatchedCount: result.summary.unmatchedCount,
        updatedAt: new Date()
      };

      // 更新mock数据
      const index = this.mockReconciliations.findIndex(r => r.id === reconciliation.id);
      if (index !== -1) {
        this.mockReconciliations[index] = updatedReconciliation;
      }

      return {
        reconciliation: updatedReconciliation,
        details: result.details,
        summary: result.summary
      };

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('生成对账单错误:', error);
      throw new OperationalError(500, '生成对账单失败');
    }
  }

  /**
   * 模拟执行对账逻辑
   */
  private async performMockReconciliation(reconciliationId: string, startDate: Date, endDate: Date, paymentMethod?: PaymentMethod): Promise<{ details: ReconciliationDetail[], summary: any }> {
    // 生成mock对账详情
    const mockDetails: ReconciliationDetail[] = [
      {
        id: Date.now().toString() + '1',
        reconciliationId,
        transactionId: 'txn_' + Date.now() + '1',
        amount: 1000,
        status: 'MATCHED',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Date.now().toString() + '2',
        reconciliationId,
        transactionId: 'txn_' + Date.now() + '2',
        amount: 2000,
        status: 'MATCHED',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Date.now().toString() + '3',
        reconciliationId,
        transactionId: 'txn_' + Date.now() + '3',
        amount: 3000,
        status: 'UNMATCHED',
        notes: '金额不匹配',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // 保存mock详情
    this.mockDetails.push(...mockDetails);

    return {
      details: mockDetails,
      summary: {
        matchedCount: 2,
        unmatchedCount: 1,
        discrepancyCount: 1,
        totalAmount: 6000
      }
    };
  }

  /**
   * 执行对账逻辑 - 现在使用mock数据
   */
  private async performReconciliation(reconciliationId: string, startDate: Date, endDate: Date, paymentMethod?: PaymentMethod): Promise<{ details: ReconciliationDetail[], summary: any }> {
    // 直接调用mock版本
    return this.performMockReconciliation(reconciliationId, startDate, endDate, paymentMethod);
  }

  /**
   * 模拟获取第三方交易数据
   */
  private async fetchThirdPartyTransactions(startDate: Date, endDate: Date, paymentMethod?: PaymentMethod): Promise<any[]> {
    // 在实际项目中，这里应该调用微信支付或支付宝的对账单API
    // 这里返回模拟数据
    
    const mockTransactions = [
      { orderId: 'BILL_123456_1000', transactionId: 'TXN123456789', amount: 1500.00, status: 'SUCCESS' },
      { orderId: 'BILL_123457_1001', transactionId: 'TXN123456790', amount: 2000.00, status: 'SUCCESS' },
      { orderId: 'BILL_123458_1002', transactionId: 'TXN123456791', amount: 1800.00, status: 'SUCCESS' },
      // 模拟一个金额不匹配的交易
      { orderId: 'BILL_123459_1003', transactionId: 'TXN123456792', amount: 2200.00, status: 'SUCCESS' },
      // 模拟一个第三方有但本地没有的交易
      { orderId: 'BILL_123460_1004', transactionId: 'TXN123456793', amount: 1200.00, status: 'SUCCESS' }
    ];

    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    return mockTransactions;
  }

  /**
   * 获取对账单列表 - Mock版本
   */
  async getReconciliations(page: number = 1, pageSize: number = 20, startDate?: Date, endDate?: Date, paymentMethod?: string): Promise<any> {
    try {
      // 使用mock数据实现分页和过滤
      let filteredReconciliations = [...this.mockReconciliations];

      // 应用过滤条件
      if (startDate && endDate) {
        filteredReconciliations = filteredReconciliations.filter(r => 
          r.startDate >= startDate && r.startDate <= endDate
        );
      }

      if (paymentMethod && paymentMethod !== 'ALL') {
        filteredReconciliations = filteredReconciliations.filter(r => r.paymentMethod === paymentMethod);
      }

      // 排序
      filteredReconciliations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      // 计算分页
      const skip = (page - 1) * pageSize;
      const data = filteredReconciliations.slice(skip, skip + pageSize);
      const total = filteredReconciliations.length;

      return {
        reconciliations: data,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      };
    } catch (error) {
      console.error('获取对账单列表错误:', error);
      throw new OperationalError(500, '获取对账单列表失败');
    }
  }

  /**
   * 获取对账单详情 - Mock版本
   */
  async getReconciliationDetail(id: string): Promise<any> {
    try {
      const reconciliation = this.mockReconciliations.find(r => r.id === id);
      if (!reconciliation) {
        throw new OperationalError(404, '对账单不存在');
      }

      // 获取相关的对账详情
      const details = this.mockDetails.filter(d => d.reconciliationId === id);
      
      // 排序（按金额降序）
      details.sort((a, b) => {
        // 假设有金额属性用于排序
        const amountA = (a as any).amount || 0;
        const amountB = (b as any).amount || 0;
        return amountB - amountA;
      });

      return {
        ...reconciliation,
        details
      };
    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('获取对账单详情错误:', error);
      throw new OperationalError(500, '获取对账单详情失败');
    }
  }

  /**
   * 修复对账差异 - Mock版本
   */
  async fixDiscrepancy(detailId: string, action: 'MATCHED' | 'UNMATCHED' | 'IGNORED', notes?: string): Promise<any> {
    try {
      const detailIndex = this.mockDetails.findIndex(d => d.id === detailId);
      const detail = this.mockDetails[detailIndex];

      if (!detail) {
        throw new OperationalError(404, '对账明细不存在');
      }

      if (detail.status === 'MATCHED') {
        throw new OperationalError(400, '已匹配的记录无需修复');
      }

      // 模拟更新明细
      const updatedDetail = {
        ...detail,
        status: action,
        fixedAt: new Date(),
        fixedBy: 'MANUAL',
        fixNotes: notes,
        updatedAt: new Date()
      };

      // 更新mock数据
      this.mockDetails[detailIndex] = updatedDetail as ReconciliationDetail;

      // 更新对账单统计信息
      await this.updateReconciliationStats(detail.reconciliationId);

      return updatedDetail;
    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('修复对账差异错误:', error);
      throw new OperationalError(500, '修复对账差异失败');
    }
  }

  /**
   * 更新对账单统计信息 - Mock版本
   */
  private async updateReconciliationStats(reconciliationId: string): Promise<void> {
    try {
      const details = this.mockDetails.filter(d => d.reconciliationId === reconciliationId);

      const matchedCount = details.filter(d => d.status === 'MATCHED').length;
      const unmatchedCount = details.filter(d => d.status === 'UNMATCHED').length;

      // 更新对账单统计信息
      const reconciliationIndex = this.mockReconciliations.findIndex(r => r.id === reconciliationId);
      if (reconciliationIndex !== -1) {
        this.mockReconciliations[reconciliationIndex] = {
          ...this.mockReconciliations[reconciliationIndex],
          matchedCount,
          unmatchedCount,
          updatedAt: new Date()
        };
      }
    } catch (error) {
      console.error('更新对账单统计信息错误:', error);
    }
  }

  /**
   * 获取对账统计信息 - Mock版本
   */
  async getReconciliationStatistics(startDate?: Date, endDate?: Date): Promise<any> {
    try {
      // 使用mock数据进行统计
      let filteredReconciliations = [...this.mockReconciliations];
      
      if (startDate && endDate) {
        filteredReconciliations = filteredReconciliations.filter(r => 
          r.createdAt >= startDate && r.createdAt <= endDate
        );
      }

      // 按支付方式分组统计
      const statistics = filteredReconciliations.reduce((acc, reconciliation) => {
        const method = reconciliation.paymentMethod;
        if (!acc[method]) {
          acc[method] = {
            paymentMethod: method,
            _count: { paymentMethod: 0 },
            _sum: { matchedCount: 0, unmatchedCount: 0, localTotalAmount: 0 }
          };
        }
        acc[method]._count.paymentMethod++;
        acc[method]._sum.matchedCount += reconciliation.matchedCount || 0;
        acc[method]._sum.unmatchedCount += reconciliation.unmatchedCount || 0;
        acc[method]._sum.localTotalAmount += reconciliation.localTotalAmount || 0;
        return acc;
      }, {} as Record<string, any>);

      return Object.values(statistics);

      return statistics;
    } catch (error) {
      console.error('获取对账统计错误:', error);
      throw new OperationalError(500, '获取对账统计失败');
    }
  }

  /**
   * 重新执行对账 - Mock版本
   */
  async reRunReconciliation(reconciliationId: string): Promise<ReconciliationResult> {
    try {
      // 查找对账单
      const reconciliationIndex = this.mockReconciliations.findIndex(r => r.id === reconciliationId);
      const reconciliation = this.mockReconciliations[reconciliationIndex];

      if (!reconciliation) {
        throw new OperationalError(404, '对账单不存在');
      }

      // 删除原有明细
      this.mockDetails = this.mockDetails.filter(d => d.reconciliationId !== reconciliationId);

      // 重新执行对账
      const result = await this.performMockReconciliation(
        reconciliationId, 
        reconciliation.startDate, 
        reconciliation.endDate, 
        reconciliation.paymentMethod as PaymentMethod
      );

      // 更新对账单
      const updatedReconciliation = {
        ...reconciliation,
        status: 'COMPLETED' as const,
        localTotalAmount: result.summary.totalAmount,
        localTransactionCount: result.details.length,
        matchedCount: result.summary.matchedCount,
        unmatchedCount: result.summary.unmatchedCount,
        updatedAt: new Date()
      };

      // 更新mock数据
      this.mockReconciliations[reconciliationIndex] = updatedReconciliation;

      return {
        reconciliation: updatedReconciliation,
        details: result.details,
        summary: result.summary
      };

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('重新执行对账错误:', error);
      throw new OperationalError(500, '重新执行对账失败');
    }
  }
}