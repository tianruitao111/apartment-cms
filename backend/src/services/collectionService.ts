// 使用mock数据替代Prisma客户端调用
import { OperationalError } from '../middleware/errorHandler';

// 定义所需的接口和类型
export type CollectionType = 'REMINDER' | 'WARNING' | 'LEGAL' | 'AUTO_DEDUCTION';

interface Bill {
  id: string;
  tenantId: string;
  propertyId: string;
  amount: number;
  dueDate: Date;
  status: string;
  tenant?: any;
  property?: any;
}

interface CollectionRecord {
  id: string;
  billId: string;
  type: CollectionType;
  amount: number;
  status: string;
  sentAt?: Date;
  createdBy: string;
  resultDetails?: any;
}

interface AutoDeductionResult {
  success: boolean;
  message: string;
  deductionRecords: CollectionRecord[];
}

interface CollectionNoticeResult {
  success: boolean;
  message: string;
  noticeRecord: CollectionRecord;
}

export class CollectionService {
  // 使用内存中的mock数据
  private mockBills: Bill[] = [];
  private mockCollectionRecords: CollectionRecord[] = [];

  constructor() {
    // 初始化一些mock数据
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // 创建一些示例账单数据
    const mockBills: Bill[] = [
      {
        id: 'bill1',
        tenantId: 'tenant1',
        propertyId: 'property1',
        amount: 1500,
        dueDate: new Date(Date.now() - 86400000 * 2), // 2天前
        status: 'UNPAID'
      },
      {
        id: 'bill2',
        tenantId: 'tenant2',
        propertyId: 'property2',
        amount: 2000,
        dueDate: new Date(Date.now() - 86400000 * 5), // 5天前
        status: 'OVERDUE'
      }
    ];
    this.mockBills.push(...mockBills);
  }



  /**
   * 触发自动扣费 - Mock版本
   */
  async triggerAutoDeduction(propertyId?: string, tenantId?: string): Promise<AutoDeductionResult> {
    try {
      // 查询未支付的账单（使用mock数据）
      let unpaidBills = this.mockBills.filter(bill => 
        bill.status.toLowerCase() === 'unpaid' && bill.dueDate <= new Date()
      );

      if (propertyId) {
        unpaidBills = unpaidBills.filter(bill => bill.propertyId === propertyId);
      }

      if (tenantId) {
        unpaidBills = unpaidBills.filter(bill => bill.tenantId === tenantId);
      }

      // 按到期日期排序
      unpaidBills.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

      if (unpaidBills.length === 0) {
        return {
          success: true,
          message: '没有需要自动扣费的账单',
          deductionRecords: []
        };
      }

      const deductionRecords: CollectionRecord[] = [];

      // 处理每个未支付账单
      for (const bill of unpaidBills) {
        try {
          // 模拟检查租客是否有绑定支付方式
          const hasPaymentMethod = Math.random() > 0.3; // 70%的几率有支付方式
          
          if (hasPaymentMethod) {
            // 尝试自动扣费
            const deductionResult = await this.processAutoDeduction(bill);
            
            if (deductionResult.success) {
              deductionRecords.push(deductionResult.record);
              console.log(`自动扣费成功: 账单 ${bill.id} 金额 ${bill.amount}元`);
            } else {
              // 扣费失败，创建催收记录
              const reminderRecord = this.createMockCollectionRecord(bill, 'REMINDER');
              deductionRecords.push(reminderRecord);
              console.log(`自动扣费失败，创建催收提醒: 账单 ${bill.id}`);
            }
          } else {
            // 没有绑定支付方式，直接创建催收记录
            const reminderRecord = this.createMockCollectionRecord(bill, 'REMINDER');
            deductionRecords.push(reminderRecord);
            console.log(`租客未绑定支付方式，创建催收提醒: 账单 ${bill.id}`);
          }
        } catch (error) {
          console.error(`处理账单 ${bill.id} 自动扣费时出错:`, error);
          // 创建失败记录
          const failedRecord = this.createMockCollectionRecord(bill, 'REMINDER', 'FAILED');
          deductionRecords.push(failedRecord);
        }
      }

      return {
        success: true,
        message: `自动扣费处理完成，共处理 ${deductionRecords.length} 个账单`,
        deductionRecords
      };

    } catch (error) {
      console.error('触发自动扣费错误:', error);
      throw new OperationalError(500, '自动扣费处理失败');
    }
  }

  /**
   * 发送催收通知（重载方法）- Mock版本
   */
  async sendCollectionNotice(billId: string, noticeType: CollectionType): Promise<CollectionNoticeResult> {
    try {
      // 获取账单信息
      const bill = this.mockBills.find(b => b.id === billId);

      if (!bill) {
        throw new OperationalError(404, '账单不存在');
      }

      if (bill.status.toLowerCase() !== 'unpaid') {
        throw new OperationalError(400, '账单已支付，无需催收');
      }

      // 创建催收记录
      const noticeRecord = this.createMockCollectionRecord(bill, noticeType);

      // 根据通知类型发送不同的催收通知
      switch (noticeType) {
        case 'REMINDER':
          await this.sendReminderNotice(bill, noticeRecord);
          break;
        case 'WARNING':
          await this.sendWarningNotice(bill, noticeRecord);
          break;
        case 'LEGAL':
          await this.sendLegalNotice(bill, noticeRecord);
          break;
        default:
          break;
      }

      return {
        success: true,
        message: '催收通知发送成功',
        noticeRecord
      };

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('发送催收通知错误:', error);
      throw new OperationalError(500, '催收通知发送失败');
    }
  }

  /**
   * 处理自动扣费 - Mock版本
   */
  private async processAutoDeduction(bill: Bill): Promise<{ success: boolean; record: CollectionRecord }> {
    try {
      // 模拟支付过程
      const paymentSuccess = Math.random() > 0.2; // 80% 成功率模拟
      
      if (paymentSuccess) {
        // 支付成功，更新账单状态
        const billIndex = this.mockBills.findIndex(b => b.id === bill.id);
        if (billIndex !== -1) {
          this.mockBills[billIndex] = { 
            ...bill, 
            status: 'PAID'
          };
        }

        // 创建成功记录
        const record = this.createMockCollectionRecord(bill, 'AUTO_DEDUCTION', 'SUCCESS', {
          deductionAmount: bill.amount,
          deductionTime: new Date().toISOString(),
          paymentMethod: 'AUTO_DEDUCTION'
        });

        return { success: true, record };
      } else {
        // 支付失败
        const record = this.createMockCollectionRecord(bill, 'AUTO_DEDUCTION', 'FAILED', {
          failureReason: '自动扣费失败，请检查支付方式或余额'
        });

        return { success: false, record };
      }

    } catch (error) {
      console.error('自动扣费处理错误:', error);
      const record = this.createMockCollectionRecord(bill, 'AUTO_DEDUCTION', 'FAILED', {
        failureReason: '系统错误'
      });
      return { success: false, record };
    }
  }

  /**
   * 创建模拟催收记录 - Mock辅助方法
   */
  private createMockCollectionRecord(
    bill: Bill, 
    type: CollectionType, 
    status: string = 'SENT',
    resultDetails?: any
  ): CollectionRecord {
    const record: CollectionRecord = {
      id: `collection_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      billId: bill.id,
      type,
      amount: bill.amount,
      status,
      createdBy: 'system',
      sentAt: new Date(),
      resultDetails
    };
    
    this.mockCollectionRecords.push(record);
    return record;
  }

  /**
   * 创建催收记录（替代方法）- Mock版本
   */
  private async createCollectionRecord(
    bill: Bill, 
    type: CollectionType, 
    status: 'PENDING' | 'SENT' | 'SUCCESS' | 'FAILED' = 'SENT',
    resultDetails?: any
  ): Promise<CollectionRecord> {
    // 直接调用mock方法
    return this.createMockCollectionRecord(bill, type, status, resultDetails);
  }

  /**
   * 发送提醒通知 - Mock版本
   */
  private async sendReminderNotice(bill: Bill, record: CollectionRecord): Promise<void> {
    // 模拟发送通知
    console.log(`发送催收提醒通知: 账单 ${bill.id}, 金额 ${bill.amount}元`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * 发送警告通知 - Mock版本
   */
  private async sendWarningNotice(bill: Bill, record: CollectionRecord): Promise<void> {
    // 模拟发送更严厉的警告通知
    console.log(`发送催收警告通知: 账单 ${bill.id}, 金额 ${bill.amount}元`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * 发送法律通知 - Mock版本
   */
  private async sendLegalNotice(bill: Bill, record: CollectionRecord): Promise<void> {
    // 模拟发送法律相关的正式通知
    console.log(`发送法律催收通知: 账单 ${bill.id}, 金额 ${bill.amount}元`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * 获取租客的催收记录 - Mock版本
   */
  async getTenantCollectionRecords(tenantId: string, page: number = 1, pageSize: number = 20) {
    try {
      // 先找出租客的所有账单ID
      const tenantBillIds = new Set(
        this.mockBills
          .filter(bill => bill.tenantId === tenantId)
          .map(bill => bill.id)
      );
      
      // 筛选出这些账单的催收记录
      let records = this.mockCollectionRecords
        .filter(record => tenantBillIds.has(record.billId))
        .sort((a, b) => (b.sentAt?.getTime() || 0) - (a.sentAt?.getTime() || 0));
      
      // 分页处理
      const skip = (page - 1) * pageSize;
      const total = records.length;
      const paginatedRecords = records.slice(skip, skip + pageSize);

      // 添加账单信息
      const recordsWithBillInfo = paginatedRecords.map(record => {
        const bill = this.mockBills.find(b => b.id === record.billId);
        return {
          ...record,
          bill: bill ? {
            billNumber: bill.id,
            amount: bill.amount,
            type: 'RENT',
            dueDate: bill.dueDate
          } : null
        };
      });

      return {
        records: recordsWithBillInfo,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      };
    } catch (error) {
      console.error('获取租客催收记录错误:', error);
      throw new OperationalError(500, '获取催收记录失败');
    }
  }

  /**
   * 获取催收统计数据 - Mock版本
   */
  async getCollectionStatistics(startDate?: Date, endDate?: Date) {
    try {
      // 筛选记录
      let records = [...this.mockCollectionRecords];
      
      if (startDate && endDate) {
        records = records.filter(record => {
          const sentAt = record.sentAt || new Date(0);
          return sentAt >= startDate && sentAt <= endDate;
        });
      }

      // 手动分组统计
      const groupedStats: any[] = [];
      const groups = new Map<string, { count: number; amount: number }>();
      
      records.forEach(record => {
        const key = `${record.type}_${record.status}`;
        if (groups.has(key)) {
          const stats = groups.get(key)!;
          stats.count++;
          stats.amount += record.amount;
        } else {
          groups.set(key, { count: 1, amount: record.amount });
        }
      });
      
      // 转换为需要的格式
      groups.forEach((value, key) => {
        const [collectionType, status] = key.split('_');
        groupedStats.push({
          collectionType,
          status,
          _count: { id: value.count },
          _sum: { amount: value.amount }
        });
      });

      return groupedStats;
    } catch (error) {
      console.error('获取催收统计数据错误:', error);
      throw new OperationalError(500, '获取催收统计失败');
    }
  }
}