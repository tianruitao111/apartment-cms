import cron from 'node-cron';
import { merchantStatusService } from '../services/merchantStatusService';

/**
 * 商家状态定时任务
 */
export class MerchantStatusCron {
  /**
   * 启动所有商家状态相关的定时任务
   */
  start() {
    console.log('启动商家状态定时任务...');

    // 1. 每小时检查一次所有商家状态
    cron.schedule('0 * * * *', async () => {
      console.log('执行每小时商家状态检查...');
      try {
        const result = await merchantStatusService.checkAndUpdateAllMerchantStatus();
        console.log(`商家状态检查完成: 总共 ${result.total} 个商家, 成功 ${result.success} 个, 失败 ${result.failed} 个`);
      } catch (error) {
        console.error('商家状态检查失败:', error);
      }
    });

    // 2. 每天凌晨2点发送套餐到期提醒
    cron.schedule('0 2 * * *', async () => {
      console.log('执行每天套餐到期提醒...');
      try {
        const result = await merchantStatusService.sendExpiryReminders();
        console.log(`套餐到期提醒发送完成: 总共 ${result.total} 个商家, 成功 ${result.success} 个, 失败 ${result.failed} 个`);
      } catch (error) {
        console.error('套餐到期提醒发送失败:', error);
      }
    });

    // 3. 每天上午10点和下午4点额外检查
    cron.schedule('0 10,16 * * *', async () => {
      console.log('执行每日额外商家状态检查...');
      try {
        const result = await merchantStatusService.checkAndUpdateAllMerchantStatus();
        console.log(`商家状态检查完成: 总共 ${result.total} 个商家, 成功 ${result.success} 个, 失败 ${result.failed} 个`);
      } catch (error) {
        console.error('商家状态检查失败:', error);
      }
    });

    console.log('商家状态定时任务启动完成');
  }

  /**
   * 停止所有商家状态相关的定时任务
   */
  stop() {
    console.log('停止商家状态定时任务...');
    // node-cron 没有提供直接停止所有任务的方法
    // 这里可以根据需要实现具体的停止逻辑
  }
}

// 导出单例实例
export const merchantStatusCron = new MerchantStatusCron();
