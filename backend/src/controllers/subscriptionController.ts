import { Request, Response } from 'express';
import { OperationalError } from '../middleware/errorHandler';
import { PrismaClient } from '@prisma/client';
import { JWTUtils } from '../utils/jwt';

const prisma = new PrismaClient();

/**
 * 套餐管理控制器
 */
export const subscriptionController = {
  /**
   * 获取套餐详情
   */
  getPackageDetails: async (req: Request, res: Response) => {
    try {
      const { plan } = req.params;
      
      // 模拟套餐数据，实际应从数据库获取
      const packages = {
        basic: {
          name: '基础版',
          price: 99,
          propertyLimit: 50,
          features: ['房源管理', '租客管理', '合同管理', '基本报表'],
        },
        pro: {
          name: '专业版',
          price: 199,
          propertyLimit: 200,
          features: ['基础版所有功能', '营销推广', '渠道分销', '高级报表'],
        },
        flagship: {
          name: '旗舰版',
          price: 399,
          propertyLimit: 500,
          features: ['专业版所有功能', '智能硬件', 'AI数据分析', '专属客服'],
        },
      };

      const packageDetails = packages[plan as keyof typeof packages];
      
      if (!packageDetails) {
        throw new OperationalError(404, '套餐不存在');
      }

      res.json({
        success: true,
        data: packageDetails,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('获取套餐详情错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 获取商户当前套餐
   */
  getCurrentPackage: async (req: Request, res: Response) => {
    try {
      const { merchantId } = req.user;
      
      const merchant = await prisma.merchant.findUnique({
        where: { id: merchantId },
        include: {
          plan: true
        }
      });

      if (!merchant) {
        throw new OperationalError(404, '商户不存在');
      }

      // 获取套餐名称
      const planName = merchant.plan?.name || 'basic';

      // 获取套餐详细信息
      const packages = {
        basic: {
          name: '基础版',
          price: 99,
          propertyLimit: 50,
          features: ['房源管理', '租客管理', '合同管理', '基本报表'],
        },
        pro: {
          name: '专业版',
          price: 199,
          propertyLimit: 200,
          features: ['基础版所有功能', '营销推广', '渠道分销', '高级报表'],
        },
        flagship: {
          name: '旗舰版',
          price: 399,
          propertyLimit: 500,
          features: ['专业版所有功能', '智能硬件', 'AI数据分析', '专属客服'],
        },
      };

      const packageDetails = packages[planName as keyof typeof packages];

      res.json({
        success: true,
        data: {
          merchant,
          packageDetails,
        },
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('获取当前套餐错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 升级/降级套餐
   */
  changePackage: async (req: Request, res: Response) => {
    try {
      const { merchantId } = req.user;
      const { newPlan, paymentMethod } = req.body;
      
      // 验证套餐类型
      const validPlans = ['basic', 'pro', 'flagship'];
      if (!validPlans.includes(newPlan)) {
        throw new OperationalError(400, '无效的套餐类型');
      }

      // 验证支付方式
      const validPaymentMethods = ['wechat', 'alipay', 'bank_transfer'];
      if (!validPaymentMethods.includes(paymentMethod)) {
        throw new OperationalError(400, '无效的支付方式');
      }

      // 获取当前商户信息
      const merchant = await prisma.merchant.findUnique({
        where: { id: merchantId },
      });

      if (!merchant) {
        throw new OperationalError(404, '商户不存在');
      }

      // 计算新的套餐有效期（在原有效期基础上延长12个月）
      const newExpiryDate = new Date(merchant.expiryDate);
      newExpiryDate.setFullYear(newExpiryDate.getFullYear() + 1);

      // 套餐价格
      const packagePrices = {
        basic: 99,
        pro: 199,
        flagship: 399,
      };

      // 查找新套餐
      const newMerchantPlan = await prisma.merchantPlan.findFirst({ where: { name: newPlan } });
      
      if (!newMerchantPlan) {
        throw new OperationalError(404, '新套餐不存在');
      }
      
      // 计算差价（这里简化处理，实际应根据当前套餐和新套餐的价格计算）
      const priceDifference = newMerchantPlan.price;

      // 更新商户套餐
      const updatedMerchant = await prisma.merchant.update({
        where: { id: merchantId },
        data: {
          planId: newMerchantPlan.id,
          propertyLimit: newMerchantPlan.propertyLimit,
          features: newMerchantPlan.features,
          expiryDate: newExpiryDate,
        },
      });

      // 记录套餐变更历史（实际应创建新表存储）
      // await prisma.subscriptionHistory.create({
      //   data: {
      //     merchantId,
      //     oldPlan: merchant.plan,
      //     newPlan,
      //     priceDifference,
      //     paymentMethod: paymentMethod as any,
      //     effectiveDate: new Date(),
      //     expiryDate: newExpiryDate,
      //   },
      // });

      res.json({
        success: true,
        message: '套餐变更成功',
        data: {
          merchant: updatedMerchant,
          priceDifference,
          paymentMethod,
        },
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('变更套餐错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 延长套餐有效期
   */
  extendPackage: async (req: Request, res: Response) => {
    try {
      const { merchantId } = req.user;
      const { months, paymentMethod } = req.body;
      
      // 验证月份
      if (!months || months <= 0 || months > 24) {
        throw new OperationalError(400, '无效的延长月份，必须在1-24之间');
      }

      // 验证支付方式
      const validPaymentMethods = ['wechat', 'alipay', 'bank_transfer'];
      if (!validPaymentMethods.includes(paymentMethod)) {
        throw new OperationalError(400, '无效的支付方式');
      }

      // 获取当前商户信息
      const merchant = await prisma.merchant.findUnique({
        where: { id: merchantId },
      });

      if (!merchant) {
        throw new OperationalError(404, '商户不存在');
      }

      // 计算新的套餐有效期
      const newExpiryDate = new Date(merchant.expiryDate);
      newExpiryDate.setMonth(newExpiryDate.getMonth() + months);

      // 套餐价格
      const packagePrices = {
        basic: 99,
        pro: 199,
        flagship: 399,
      };

      // 查找当前套餐
      if (!merchant.planId) {
        throw new OperationalError(404, '商户未设置套餐');
      }
      
      const currentMerchantPlan = await prisma.merchantPlan.findFirst({ where: { id: merchant.planId } });
      
      if (!currentMerchantPlan) {
        throw new OperationalError(404, '套餐不存在');
      }
      
      // 计算总价
      const monthlyPrice = currentMerchantPlan.price;
      const totalPrice = (monthlyPrice / 12) * months;

      // 更新商户套餐有效期
      const updatedMerchant = await prisma.merchant.update({
        where: { id: merchantId },
        data: {
          expiryDate: newExpiryDate,
        },
      });

      res.json({
        success: true,
        message: '套餐有效期延长成功',
        data: {
          merchant: updatedMerchant,
          totalPrice,
          months,
          paymentMethod,
        },
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('延长套餐有效期错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },

  /**
   * 获取所有可用套餐
   */
  getAllPackages: async (req: Request, res: Response) => {
    try {
      // 模拟套餐数据，实际应从数据库获取
      const packages = [
        {
          plan: 'basic',
          name: '基础版',
          price: 99,
          propertyLimit: 50,
          features: ['房源管理', '租客管理', '合同管理', '基本报表'],
        },
        {
          plan: 'pro',
          name: '专业版',
          price: 199,
          propertyLimit: 200,
          features: ['基础版所有功能', '营销推广', '渠道分销', '高级报表'],
        },
        {
          plan: 'flagship',
          name: '旗舰版',
          price: 399,
          propertyLimit: 500,
          features: ['专业版所有功能', '智能硬件', 'AI数据分析', '专属客服'],
        },
      ];

      res.json({
        success: true,
        data: packages,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('获取所有套餐错误:', error);
        res.status(500).json({
          success: false,
          message: '服务器内部错误',
        });
      }
    }
  },
};
