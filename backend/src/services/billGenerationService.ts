import { PrismaClient } from '@prisma/client';
import { OperationalError } from '../middleware/errorHandler';

/**
 * 自动账单生成服务
 */
export class BillGenerationService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * 生成所有到期的租金账单
   */
  async generateRentBills(): Promise<number> {
    try {
      const today = new Date();
      
      // 获取所有生效中的合同
      const activeContracts = await this.prisma.contract.findMany({
        where: {
          status: 'active'
        },
        include: {
          tenant: true,
          property: true
        }
      });

      let generatedCount = 0;

      // 为每个生效中的合同生成租金账单
      for (const contract of activeContracts) {
        // 检查本月是否已经生成过租金账单
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth());
        lastMonth.setDate(1);
        
        const hasExistingBill = await this.prisma.bill.findFirst({
          where: {
            contractId: contract.id,
            type: 'Rent',
            createdAt: {
              gte: lastMonth
            }
          }
        });

        if (!hasExistingBill) {
          // 生成本月租金账单
          const dueDate = new Date();
          dueDate.setDate(5); // 每月5号到期
          
          if (dueDate < today) {
            dueDate.setMonth(dueDate.getMonth() + 1);
          }

          await this.prisma.bill.create({
            data: {
              contractId: contract.id,
              tenantId: contract.tenantId,
              propertyId: contract.propertyId,
              tenantName: contract.tenantName,
              propertyUnit: contract.propertyName,
              amount: contract.rent,
              type: 'Rent',
              description: `${today.getFullYear()}年${today.getMonth() + 1}月租金`,
              dueDate,
              status: 'unpaid'
            }
          });

          generatedCount++;
        }
      }

      return generatedCount;
    } catch (error) {
      console.error('生成租金账单错误:', error);
      throw new OperationalError(500, '生成租金账单失败');
    }
  }

  /**
   * 生成滞纳金账单
   */
  async generateLateFeeBills(): Promise<number> {
    try {
      const today = new Date();
      
      // 获取所有逾期未付的账单
      const overdueBills = await this.prisma.bill.findMany({
        where: {
          status: 'overdue',
          type: 'Rent',
          lateFeeAmount: { equals: null }
        },
        include: {
          contract: true
        }
      });

      let generatedCount = 0;

      // 为每个逾期账单生成滞纳金
      for (const bill of overdueBills) {
        // 计算逾期天数
        const dueDate = new Date(bill.dueDate);
        const overdueDays = Math.ceil((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        
        // 计算滞纳金（假设为租金的1%/天，最高不超过租金的30%）
        const lateFeeRate = 0.01;
        const maxLateFeeRate = 0.3;
        const lateFee = Math.min(
          bill.amount * lateFeeRate * overdueDays,
          bill.amount * maxLateFeeRate
        );

        if (lateFee > 0) {
          // 更新原账单的滞纳金金额
          await this.prisma.bill.update({
            where: { id: bill.id },
            data: {
              lateFeeAmount: lateFee,
              amount: bill.amount + lateFee
            }
          });

          generatedCount++;
        }
      }

      return generatedCount;
    } catch (error) {
      console.error('生成滞纳金账单错误:', error);
      throw new OperationalError(500, '生成滞纳金账单失败');
    }
  }

  /**
   * 更新所有账单的状态（逾期/未逾期）
   */
  async updateBillStatuses(): Promise<number> {
    try {
      const today = new Date();
      
      // 更新逾期账单状态
      const updatedCount = await this.prisma.bill.updateMany({
        where: {
          status: 'unpaid',
          dueDate: {
            lt: today
          }
        },
        data: {
          status: 'overdue'
        }
      });

      return updatedCount.count;
    } catch (error) {
      console.error('更新账单状态错误:', error);
      throw new OperationalError(500, '更新账单状态失败');
    }
  }

  /**
   * 运行所有自动账单生成任务
   */
  async runAllBillingTasks(): Promise<{ rentBills: number; lateFees: number; statusUpdates: number }> {
    try {
      // 先更新账单状态
      const statusUpdates = await this.updateBillStatuses();
      
      // 生成租金账单
      const rentBills = await this.generateRentBills();
      
      // 生成滞纳金账单
      const lateFees = await this.generateLateFeeBills();

      return {
        rentBills,
        lateFees,
        statusUpdates
      };
    } catch (error) {
      console.error('运行自动账单生成任务错误:', error);
      throw new OperationalError(500, '运行自动账单生成任务失败');
    }
  }

  /**
   * 为特定合同生成水电账单
   */
  async generateUtilityBill(params: {
    contractId: string;
    tenantId: string;
    propertyId: string;
    tenantName: string;
    propertyUnit: string;
    amount: number;
    utilityType: 'Water' | 'Electricity' | 'Gas';
    period: string;
    dueDate: Date;
  }): Promise<void> {
    try {
      await this.prisma.bill.create({
        data: {
          contractId: params.contractId,
          tenantId: params.tenantId,
          propertyId: params.propertyId,
          tenantName: params.tenantName,
          propertyUnit: params.propertyUnit,
          amount: params.amount,
          type: params.utilityType,
          description: `${params.period} ${params.utilityType}费`,
          dueDate: params.dueDate,
          status: 'unpaid'
        }
      });
    } catch (error) {
      console.error('生成水电账单错误:', error);
      throw new OperationalError(500, '生成水电账单失败');
    }
  }
}
