import { PrismaClient } from '@prisma/client';
import { OperationalError } from '../middleware/errorHandler';
import { merchantStatusService } from './merchantStatusService';
import cron from 'node-cron';

const prisma = new PrismaClient();

/**
 * 定时任务服务
 */
export class ScheduledTaskService {
  /**
   * 每日任务：生成账单
   */
  async dailyBillGeneration() {
    try {
      // 实际项目中，这里应该生成每日账单
      // 以下是模拟实现
      const generatedBills = 10;
      const successCount = 8;
      const failedCount = 2;

      console.log(`每日账单生成任务完成：共生成 ${generatedBills} 个账单，成功 ${successCount} 个，失败 ${failedCount} 个`);

      return {
        generatedBills,
        successCount,
        failedCount,
      };
    } catch (error) {
      console.error('每日账单生成任务失败:', error);
      throw new OperationalError(500, '每日账单生成任务失败');
    }
  }

  /**
   * 每日任务：套餐到期提醒
   */
  async dailyExpiryReminder() {
    try {
      // 调用商户状态管理服务发送到期提醒
      const result = await merchantStatusService.sendExpiryReminders();

      console.log(`每日套餐到期提醒任务完成：共发送 ${result.total} 个提醒，成功 ${result.success} 个，失败 ${result.failed} 个`);

      return result;
    } catch (error) {
      console.error('每日套餐到期提醒任务失败:', error);
      throw new OperationalError(500, '每日套餐到期提醒任务失败');
    }
  }

  /**
   * 每日任务：自动续费
   */
  async dailyAutoRenewal() {
    try {
      // 实际项目中，这里应该处理自动续费
      // 以下是模拟实现
      const processedCount = 10;
      const successCount = 8;
      const failedCount = 2;

      console.log(`每日自动续费任务完成：共处理 ${processedCount} 个商户，成功 ${successCount} 个，失败 ${failedCount} 个`);

      return {
        processedCount,
        successCount,
        failedCount,
      };
    } catch (error) {
      console.error('每日自动续费任务失败:', error);
      throw new OperationalError(500, '每日自动续费任务失败');
    }
  }

  /**
   * 任务：检查并更新商户状态
   */
  async checkAndUpdateMerchantStatus() {
    try {
      // 调用商户状态管理服务检查并更新商户状态
      const result = await merchantStatusService.checkAndUpdateAllMerchantStatus();

      console.log(`商户状态检查任务完成：共检查 ${result.total} 个商户，成功 ${result.success} 个，失败 ${result.failed} 个`);

      return result;
    } catch (error) {
      console.error('商户状态检查任务失败:', error);
      throw new OperationalError(500, '商户状态检查任务失败');
    }
  }

  /**
   * 执行所有每日任务
   */
  async executeDailyTasks() {
    try {
      console.log('开始执行每日任务...');

      const results = {
        billGeneration: await this.dailyBillGeneration(),
        expiryReminder: await this.dailyExpiryReminder(),
        autoRenewal: await this.dailyAutoRenewal(),
        merchantStatusCheck: await this.checkAndUpdateMerchantStatus(),
      };

      console.log('每日任务执行完成:', results);

      return results;
    } catch (error) {
      console.error('执行每日任务失败:', error);
      throw new OperationalError(500, '执行每日任务失败');
    }
  }

  /**
   * 初始化定时任务
   */
  initScheduledTasks() {
    try {
      console.log('初始化定时任务...');

      // 1. 每天凌晨1点执行所有每日任务
      cron.schedule('0 1 * * *', async () => {
        console.log('执行每日定时任务...');
        await this.executeDailyTasks();
      });

      // 2. 每小时检查一次商家状态
      cron.schedule('0 * * * *', async () => {
        console.log('执行每小时商家状态检查...');
        await this.checkAndUpdateMerchantStatus();
      });

      // 3. 每天上午10点和下午4点额外检查商家状态
      cron.schedule('0 10,16 * * *', async () => {
        console.log('执行每日额外商家状态检查...');
        await this.checkAndUpdateMerchantStatus();
      });

      // 4. 每天凌晨2点发送套餐到期提醒
      cron.schedule('0 2 * * *', async () => {
        console.log('执行每日套餐到期提醒...');
        await this.dailyExpiryReminder();
      });

      console.log('所有定时任务初始化完成');
      return true;
    } catch (error) {
      console.error('初始化定时任务失败:', error);
      throw new OperationalError(500, '初始化定时任务失败');
    }
  }
}

// 导出单例实例
export const scheduledTaskService = new ScheduledTaskService();
