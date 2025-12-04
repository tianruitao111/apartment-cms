import { merchantStatusService } from '../services/merchantStatusService';
import cron from 'node-cron';

/**
 * 商家状态定时任务
 */
export class MerchantStatusCron {
  /**
   * 启动所有定时任务
   */
  static start() {
    console.log('🚀 启动商家状态定时任务...');
    
    // 1. 每小时检查一次所有商家状态
    // 检查套餐有效期和房源数量限制，更新商家状态
    cron.schedule('0 * * * *', async () => {
      try {
        console.log('⏰ 开始执行商家状态检查任务...');
        const result = await merchantStatusService.checkAndUpdateAllMerchantStatus();
        console.log(`✅ 商家状态检查完成: 共检查 ${result.total} 个商家，成功 ${result.success} 个，失败 ${result.failed} 个`);
      } catch (error) {
        console.error('❌ 商家状态检查任务执行失败:', error);
      }
    });

    // 2. 每天凌晨2点发送套餐到期提醒
    // 提醒30天内即将到期的商家
    cron.schedule('0 2 * * *', async () => {
      try {
        console.log('⏰ 开始执行商家套餐到期提醒任务...');
        const result = await merchantStatusService.sendExpiryReminders();
        console.log(`✅ 商家套餐到期提醒发送完成: 共发送 ${result.total} 个提醒，成功 ${result.success} 个，失败 ${result.failed} 个`);
      } catch (error) {
        console.error('❌ 商家套餐到期提醒任务执行失败:', error);
      }
    });

    // 3. 每天上午10点和下午4点检查即将到期的商家
    // 额外的检查，确保商家状态及时更新
    cron.schedule('0 10,16 * * *', async () => {
      try {
        console.log('⏰ 开始执行商家状态额外检查任务...');
        const result = await merchantStatusService.checkAndUpdateAllMerchantStatus();
        console.log(`✅ 商家状态额外检查完成: 共检查 ${result.total} 个商家，成功 ${result.success} 个，失败 ${result.failed} 个`);
      } catch (error) {
        console.error('❌ 商家状态额外检查任务执行失败:', error);
      }
    });

    console.log('✅ 所有商家状态定时任务已启动');
  }
}
