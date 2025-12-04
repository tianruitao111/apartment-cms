import { OperationalError } from '../middleware/errorHandler';
import { PrismaClient, Contract, Tenant, Property } from '@prisma/client';

type ContractStatus = 'pending' | 'active' | 'expired' | 'terminated' | 'rejected' | 'signing';

interface ContractCreateParams {
  tenantId: string;
  propertyId: string;
  startDate: Date;
  endDate: Date;
  monthlyRent: number;
  depositAmount?: number;
  createdBy: string;
}

interface ContractSignParams {
  contractId: string;
  signerType: 'landlord' | 'tenant';
  signerName: string;
  signerIdCard: string;
  signTime: Date;
}

export class ContractService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * 创建合同
   */
  async createContract(params: ContractCreateParams): Promise<Contract> {
    try {
      // 验证租客和房源是否存在
      const [tenant, property] = await Promise.all([
        this.prisma.tenant.findUnique({ where: { id: params.tenantId } }),
        this.prisma.property.findUnique({ where: { id: params.propertyId } })
      ]);

      if (!tenant) {
        throw new OperationalError(404, '租客不存在');
      }

      if (!property) {
        throw new OperationalError(404, '房源不存在');
      }

      if (property.status !== 'vacant') {
        throw new OperationalError(400, '房源已被占用，无法创建合同');
      }

      // 验证合同日期
      if (params.startDate >= params.endDate) {
        throw new OperationalError(400, '合同开始日期必须早于结束日期');
      }

      // 生成合同编号
      const contractNumber = `HT${property.area.slice(0, 2)}${property.community.slice(0, 2)}${Date.now().toString().slice(-6)}`;

      // 创建合同
      const contract = await this.prisma.contract.create({
        data: {
          tenantId: params.tenantId,
          propertyId: params.propertyId,
          creatorId: params.createdBy,
          tenantName: tenant.name,
          propertyName: `${property.community} ${property.unitNumber}`,
          startDate: params.startDate,
          endDate: params.endDate,
          rent: params.monthlyRent,
          deposit: params.depositAmount || 0,
        },
      });

      // 更新房源状态
      await this.prisma.property.update({
        where: { id: params.propertyId },
        data: { status: 'occupied' }
      });

      // 更新租客合同状态
      await this.prisma.tenant.update({
        where: { id: params.tenantId },
        data: { contractStatus: 'pending' }
      });

      return contract;

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('创建合同错误:', error);
      throw new OperationalError(500, '创建合同失败');
    }
  }

  /**
   * 签署合同
   */
  async signContract(params: ContractSignParams): Promise<Contract> {
    try {
      const contract = await this.prisma.contract.findUnique({
        where: { id: params.contractId },
        include: { tenant: true, property: true }
      });

      if (!contract) {
        throw new OperationalError(404, '合同不存在');
      }

      if (contract.status === 'expired') {
        throw new OperationalError(400, '合同已过期，无法签署');
      }

      // 更新签署状态
      const signStatus = contract.signStatus ? JSON.parse(contract.signStatus) : {};
      signStatus[params.signerType] = {
        name: params.signerName,
        idCard: params.signerIdCard,
        signTime: params.signTime.toISOString()
      };

      // 检查是否双方都已签署
      let status: ContractStatus = contract.status as ContractStatus;
      if (params.signerType === 'landlord' && signStatus.tenant) {
        status = 'active';
      } else if (params.signerType === 'tenant' && signStatus.landlord) {
        status = 'active';
      } else if (Object.keys(signStatus).length === 0) {
        status = 'pending';
      } else {
        status = 'signing';
      }

      // 更新合同
      const updatedContract = await this.prisma.contract.update({
        where: { id: params.contractId },
        data: {
          signStatus: JSON.stringify(signStatus),
          status
        }
      });

      // 如果合同生效，更新租客状态
      if (status === 'active') {
        await this.prisma.tenant.update({
          where: { id: contract.tenantId },
          data: { contractStatus: 'active' }
        });

        // 创建初始租金账单
        await this.createInitialRentBill(updatedContract as Contract & { tenant: Tenant; property: Property });
      }

      return updatedContract;

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('签署合同错误:', error);
      throw new OperationalError(500, '签署合同失败');
    }
  }

  /**
   * 创建初始租金账单
   */
  private async createInitialRentBill(contract: Contract & { tenant: Tenant; property: Property }): Promise<void> {
    try {
      // 计算第一个月的租金
      const today = new Date();
      const dueDate = new Date(contract.startDate);
      dueDate.setMonth(dueDate.getMonth() + 1);
      
      // 如果合同已经开始，创建当月租金账单
      if (today >= contract.startDate) {
        
        await this.prisma.bill.create({
          data: {
            tenantId: contract.tenantId,
            propertyId: contract.propertyId,
            contractId: contract.id,
            tenantName: contract.tenantName,
            propertyUnit: contract.propertyName,
            amount: contract.rent,
            type: 'Rent',
            description: `${contract.startDate.getMonth() + 1}月租金`,
            dueDate,
            status: 'unpaid',
          }
        });
      }
    } catch (error) {
      console.error('创建初始租金账单错误:', error);
    }
  }

  /**
   * 获取合同详情
   */
  async getContractDetail(contractId: string, merchantId?: string) {
    try {
      const whereClause: any = { id: contractId };
      
      if (merchantId) {
        whereClause.property = {
          merchantId
        };
      }

      const contract = await this.prisma.contract.findUnique({
        where: whereClause,
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              phone: true,
              idCard: true,
            }
          },
          property: {
            select: {
              id: true,
              area: true,
              community: true,
              unitNumber: true,
              type: true,
              price: true,
            }
          },
          bills: {
            select: {
              id: true,
              amount: true,
              type: true,
              status: true,
              dueDate: true
            },
            orderBy: { dueDate: 'desc' }
          }
        }
      });

      if (!contract) {
        throw new OperationalError(404, '合同不存在');
      }

      return contract;
    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('获取合同详情错误:', error);
      throw new OperationalError(500, '获取合同详情失败');
    }
  }

  /**
   * 获取合同列表
   */
  async getContracts(page: number = 1, pageSize: number = 20, filters?: {
    status?: ContractStatus;
    propertyId?: string;
    tenantId?: string;
    startDate?: Date;
    endDate?: Date;
    merchantId?: string;
  }) {
    try {
      const skip = (page - 1) * pageSize;
      
      const whereClause: any = {};
      
      if (filters) {
        if (filters.status) {
          whereClause.status = filters.status;
        }
        if (filters.propertyId) {
          whereClause.propertyId = filters.propertyId;
        }
        if (filters.tenantId) {
          whereClause.tenantId = filters.tenantId;
        }
        if (filters.startDate && filters.endDate) {
          whereClause.startDate = {
            gte: filters.startDate,
            lte: filters.endDate
          };
        }
        if (filters.merchantId) {
          whereClause.property = {
            merchantId: filters.merchantId
          };
        }
      }

      const [contracts, total] = await Promise.all([
        this.prisma.contract.findMany({
          where: whereClause,
          include: {
            tenant: {
              select: {
                name: true,
                phone: true
              }
            },
            property: {
              select: {
                area: true,
                community: true,
                unitNumber: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: pageSize
        }),
        this.prisma.contract.count({ where: whereClause })
      ]);

      return {
        contracts,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      };
    } catch (error) {
      console.error('获取合同列表错误:', error);
      throw new OperationalError(500, '获取合同列表失败');
    }
  }

  /**
   * 续签合同
   */
  async renewContract(contractId: string, newEndDate: Date, createdBy: string, newMonthlyRent?: number): Promise<Contract> {
    try {
      const originalContract = await this.prisma.contract.findUnique({
        where: { id: contractId },
        include: { tenant: true, property: true }
      });

      if (!originalContract) {
        throw new OperationalError(404, '合同不存在');
      }

      if (originalContract.status !== 'active') {
        throw new OperationalError(400, '只有生效中的合同才能续签');
      }

      if (newEndDate <= originalContract.endDate) {
        throw new OperationalError(400, '续签结束日期必须晚于原合同结束日期');
      }

      // 创建续签合同
      const newContract = await this.createContract({
        tenantId: originalContract.tenantId,
        propertyId: originalContract.propertyId,
        startDate: new Date(originalContract.endDate.getTime() + 24 * 60 * 60 * 1000), // 原合同结束后的第二天
        endDate: newEndDate,
        monthlyRent: newMonthlyRent || originalContract.rent,
        depositAmount: originalContract.deposit,
        createdBy
      });

      // 更新原合同状态为过期
      await this.prisma.contract.update({
        where: { id: contractId },
        data: { status: 'expired' }
      });

      return newContract;

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('续签合同错误:', error);
      throw new OperationalError(500, '续签合同失败');
    }
  }

  /**
   * 终止合同
   */
  async terminateContract(contractId: string, terminationReason: string, operatorId: string): Promise<Contract> {
    try {
      const contract = await this.prisma.contract.findUnique({
        where: { id: contractId },
        include: { tenant: true, property: true }
      });

      if (!contract) {
        throw new OperationalError(404, '合同不存在');
      }

      if (contract.status === 'expired' || contract.status === 'rejected') {
        throw new OperationalError(400, '合同已终止或已过期');
      }

      // 更新合同状态
      const signStatus = contract.signStatus ? JSON.parse(contract.signStatus) : {};
      const updatedContract = await this.prisma.contract.update({
        where: { id: contractId },
        data: {
          status: 'terminated',
          signStatus: JSON.stringify({
            ...signStatus,
            termination: {
              reason: terminationReason,
              operator: operatorId,
              time: new Date().toISOString()
            }
          })
        }
      });

      // 更新房源状态为空置
      await this.prisma.property.update({
        where: { id: contract.propertyId },
        data: { status: 'vacant' }
      });

      // 更新租客合同状态
      await this.prisma.tenant.update({
        where: { id: contract.tenantId },
        data: { contractStatus: 'expired' }
      });

      return updatedContract;

    } catch (error) {
      if (error instanceof OperationalError) {
        throw error;
      }
      console.error('终止合同错误:', error);
      throw new OperationalError(500, '终止合同失败');
    }
  }

  /**
   * 获取合同统计
   */
  async getContractStatistics(startDate?: Date, endDate?: Date) {
    try {
      const whereClause: any = {};
      
      if (startDate && endDate) {
        whereClause.createdAt = {
          gte: startDate,
          lte: endDate
        };
      }

      const statistics = await this.prisma.contract.groupBy({
        by: ['status'],
        where: whereClause,
        _count: { id: true },
        _sum: { 
          rent: true,
          deposit: true
        }
      });

      return statistics;
    } catch (error) {
      console.error('获取合同统计错误:', error);
      throw new OperationalError(500, '获取合同统计失败');
    }
  }

  /**
   * 检查即将到期的合同
   */
  async getExpiringContracts(days: number = 30) {
    try {
      const warningDate = new Date();
      warningDate.setDate(warningDate.getDate() + days);

      const expiringContracts = await this.prisma.contract.findMany({
        where: {
          status: 'active',
          endDate: {
            lte: warningDate,
            gte: new Date()
          }
        },
        include: {
          tenant: {
            select: {
              name: true,
              phone: true,
            }
          },
          property: {
            select: {
              area: true,
              community: true,
              unitNumber: true
            }
          }
        },
        orderBy: { endDate: 'asc' }
      });

      return expiringContracts;
    } catch (error) {
      console.error('检查即将到期合同错误:', error);
      throw new OperationalError(500, '检查即将到期合同失败');
    }
  }
}
