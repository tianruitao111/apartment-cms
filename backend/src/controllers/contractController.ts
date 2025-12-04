import { Request, Response } from 'express';
import { ContractService } from '../services/contractService';
import { OperationalError } from '../middleware/errorHandler';

const contractService = new ContractService();

export class ContractController {

  /**
   * 创建合同
   */
  async createContract(req: Request, res: Response) {
    try {
      const { tenantId, propertyId, startDate, endDate, monthlyRent, depositAmount } = req.body;
      const createdBy = req.user?.id || 'system';

      if (!tenantId || !propertyId || !startDate || !endDate || !monthlyRent) {
        throw new OperationalError(400, '租客ID、房源ID、开始日期、结束日期和月租金为必填项');
      }

      const contract = await contractService.createContract({
        tenantId,
        propertyId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        monthlyRent,
        depositAmount,
        createdBy
      });

      res.status(201).json({
        success: true,
        data: contract,
        message: '合同创建成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('创建合同错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 签署合同
   */
  async signContract(req: Request, res: Response) {
    try {
      const { id: contractId } = req.params;
      const { signerType, signerName, signerIdCard } = req.body;

      if (!contractId || !signerType || !signerName || !signerIdCard) {
        throw new OperationalError(400, '合同ID、签署人类型、签署人姓名和身份证号为必填项');
      }

      if (signerType !== 'landlord' && signerType !== 'tenant') {
        throw new OperationalError(400, '签署人类型必须是 landlord 或 tenant');
      }

      const contract = await contractService.signContract({
        contractId,
        signerType,
        signerName,
        signerIdCard,
        signTime: new Date()
      });

      res.status(200).json({
        success: true,
        data: contract,
        message: '合同签署成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('签署合同错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 获取合同详情
   */
  async getContractDetail(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const merchantId = req.user?.merchantId;

      if (!id) {
        throw new OperationalError(400, '合同ID为必填项');
      }

      if (!merchantId) {
        throw new OperationalError(401, 'Merchant not found');
      }

      const contract = await contractService.getContractDetail(id, merchantId);

      res.status(200).json({
        success: true,
        data: contract,
        message: '合同详情查询成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('查询合同详情错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 获取合同列表
   */
  async getContracts(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 20;
      const status = req.query.status as string;
      const propertyId = req.query.propertyId as string;
      const tenantId = req.query.tenantId as string;
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      const merchantId = req.user?.merchantId;

      if (!merchantId) {
        throw new OperationalError(401, 'Merchant not found');
      }

      const result = await contractService.getContracts(
        page,
        pageSize,
        {
          status: status as any,
          propertyId,
          tenantId,
          startDate,
          endDate,
          merchantId
        }
      );

      res.status(200).json({
        success: true,
        data: result.contracts,
        total: result.total,
        page,
        pageSize,
        totalPages: result.totalPages,
        message: '合同列表查询成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('查询合同列表错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 续签合同
   */
  async renewContract(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { newEndDate, newMonthlyRent } = req.body;
      const createdBy = req.user?.id || 'system';

      if (!id || !newEndDate) {
        throw new OperationalError(400, '合同ID和新的结束日期为必填项');
      }

      const newContract = await contractService.renewContract(
        id,
        new Date(newEndDate),
        newMonthlyRent,
        createdBy
      );

      res.status(201).json({
        success: true,
        data: newContract,
        message: '合同续签成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('续签合同错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 终止合同
   */
  async terminateContract(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const updatedBy = req.user?.id || 'system';

      if (!id || !reason) {
        throw new OperationalError(400, '合同ID和原因为必填项');
      }

      const contract = await contractService.terminateContract(
        id,
        reason,
        updatedBy
      );

      res.status(200).json({
        success: true,
        data: contract,
        message: '合同终止成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('终止合同错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 获取合同统计数据
   */
  async getContractStatistics(req: Request, res: Response) {
    try {
      const stats = await contractService.getContractStatistics();
      res.status(200).json({
        success: true,
        data: stats,
        message: '合同统计数据查询成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('查询合同统计数据错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }

  /**
   * 获取即将到期的合同
   */
  async getExpiringContracts(req: Request, res: Response) {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const contracts = await contractService.getExpiringContracts(days);
      res.status(200).json({
        success: true,
        data: contracts,
        message: '即将到期的合同查询成功'
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      } else {
        console.error('查询即将到期的合同错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误'
        });
      }
    }
  }
}

const contractController = new ContractController();

export const createContract = contractController.createContract.bind(contractController);
export const signContract = contractController.signContract.bind(contractController);
export const getContractDetail = contractController.getContractDetail.bind(contractController);
export const getContracts = contractController.getContracts.bind(contractController);
export const renewContract = contractController.renewContract.bind(contractController);
export const terminateContract = contractController.terminateContract.bind(contractController);
export const getContractStatistics = contractController.getContractStatistics.bind(contractController);
export const getExpiringContracts = contractController.getExpiringContracts.bind(contractController);
