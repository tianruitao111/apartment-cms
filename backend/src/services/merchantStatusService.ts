import { PrismaClient } from '@prisma/client';
import { OperationalError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

/**
 * 商户状态管理服务
 */
export class MerchantStatusService {
  /**
   * 检查并更新所有商户状态
   */
  async checkAndUpdateAllMerchantStatus() {
    try {
      // 获取所有商户
      const merchants = await prisma.merchant.findMany();

      const updateResults = [];

      for (const merchant of merchants) {
        try {
          // 检查套餐有效期
          const isExpired = await this.checkPackageExpiry(merchant.id);
          // 检查房源数量限制
          const isOverLimit = await this.checkPropertyLimit(merchant.id);

          // 更新商户状态
          const updatedMerchant = await this.updateMerchantStatus(
            merchant.id,
            isExpired,
            isOverLimit
          );

          updateResults.push({
            merchantId: merchant.id,
            success: true,
            isExpired,
            isOverLimit,
            newStatus: updatedMerchant.status,
          });
        } catch (error) {
          updateResults.push({
            merchantId: merchant.id,
            success: false,
            error: error instanceof Error ? error.message : '未知错误',
          });
        }
      }

      return {
        total: merchants.length,
        success: updateResults.filter((r) => r.success).length,
        failed: updateResults.filter((r) => !r.success).length,
        results: updateResults,
      };
    } catch (error) {
      console.error('检查并更新商户状态失败:', error);
      throw new OperationalError(500, '检查并更新商户状态失败');
    }
  }

  /**
   * 检查商户套餐是否过期
   */
  async checkPackageExpiry(merchantId: string) {
    try {
      const merchant = await prisma.merchant.findUnique({
        where: { id: merchantId },
        select: { expiryDate: true },
      });

      if (!merchant) {
        throw new OperationalError(404, '商户不存在');
      }

      // 检查套餐是否过期
      const now = new Date();
      return now > merchant.expiryDate;
    } catch (error) {
      console.error(`检查商户 ${merchantId} 套餐过期失败:`, error);
      throw error;
    }
  }

  /**
   * 检查商户房源数量是否超过限制
   */
  async checkPropertyLimit(merchantId: string) {
    try {
      const merchant = await prisma.merchant.findUnique({
        where: { id: merchantId },
        include: {
          plan: {
            select: {
              propertyLimit: true
            }
          }
        }
      });

      if (!merchant) {
        throw new OperationalError(404, '商户不存在');
      }

      if (!merchant.plan) {
        throw new OperationalError(404, '商户未设置套餐');
      }

      // 获取商户房源数量和套餐限制
      const propertyCount = merchant.propertyCount;
      const propertyLimit = merchant.plan.propertyLimit;

      return propertyCount > propertyLimit;
    } catch (error) {
      console.error(`检查商户 ${merchantId} 房源限制失败:`, error);
      throw error;
    }
  }

  /**
   * 更新商户状态
   */
  async updateMerchantStatus(
    merchantId: string,
    isExpired: boolean,
    isOverLimit: boolean
  ) {
    try {
      let status = 'active';

      if (isExpired) {
        status = 'suspended';
      } else if (isOverLimit) {
        status = 'warning';
      }

      const updatedMerchant = await prisma.merchant.update({
        where: { id: merchantId },
        data: {
          status: status as any,
        },
      });

      return updatedMerchant;
    } catch (error) {
      console.error(`更新商户 ${merchantId} 状态失败:`, error);
      throw error;
    }
  }

  /**
   * 获取商户状态详情
   */
  async getMerchantStatusDetail(merchantId: string) {
    try {
      const merchant = await prisma.merchant.findUnique({
        where: { id: merchantId },
        include: {
          plan: {
            select: {
              id: true,
              name: true,
              propertyLimit: true
            }
          }
        }
      });

      if (!merchant) {
        throw new OperationalError(404, '商户不存在');
      }

      if (!merchant.plan) {
        throw new OperationalError(404, '商户未设置套餐');
      }

      // 计算剩余天数
      const now = new Date();
      const daysRemaining = Math.ceil(
        (merchant.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      // 检查是否过期
      const isExpired = now > merchant.expiryDate;
      // 检查房源是否超限
      const isOverLimit = merchant.propertyCount > merchant.plan.propertyLimit;

      return {
        ...merchant,
        plan: merchant.plan.name,
        propertyLimit: merchant.plan.propertyLimit,
        daysRemaining,
        isExpired,
        isOverLimit,
        statusReason: isExpired
          ? '套餐已过期'
          : isOverLimit
          ? '房源数量超过限制'
          : '正常',
      };
    } catch (error) {
      console.error(`获取商户 ${merchantId} 状态详情失败:`, error);
      throw error;
    }
  }

  /**
   * 发送套餐到期提醒
   */
  async sendExpiryReminders() {
    try {
      // 获取30天内即将到期的商户
      const thirtyDaysLater = new Date();
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

      const expiringMerchants = await prisma.merchant.findMany({
        where: {
          expiryDate: {
            lte: thirtyDaysLater,
            gte: new Date(),
          },
          status: 'active',
        },
      });

      // 发送提醒（模拟，实际应调用邮件或短信服务）
      const reminderResults = expiringMerchants.map(async (merchant) => {
        try {
          // 计算剩余天数
          const daysRemaining = Math.ceil(
            (merchant.expiryDate.getTime() - new Date().getTime()) /
              (1000 * 60 * 60 * 24)
          );

          // 发送提醒
          console.log(
            `发送套餐到期提醒给商户 ${merchant.name}，剩余 ${daysRemaining} 天`
          );

          return {
            merchantId: merchant.id,
            success: true,
            daysRemaining,
          };
        } catch (error) {
          return {
            merchantId: merchant.id,
            success: false,
            error: error instanceof Error ? error.message : '未知错误',
          };
        }
      });

      const results = await Promise.all(reminderResults);

      return {
        total: expiringMerchants.length,
        success: results.filter((r) => r.success).length,
        failed: results.filter((r) => !r.success).length,
        results,
      };
    } catch (error) {
      console.error('发送套餐到期提醒失败:', error);
      throw new OperationalError(500, '发送套餐到期提醒失败');
    }
  }
}

// 导出单例实例
export const merchantStatusService = new MerchantStatusService();
