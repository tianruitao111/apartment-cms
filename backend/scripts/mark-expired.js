/**
 * 定时任务：标记过期数据
 * 建议每小时执行一次
 */

const { CouponService } = require('../dist/services/marketing/couponService');
const { PointService } = require('../dist/services/marketing/pointService');

async function markExpired() {
  try {
    console.log('[定时任务] 开始标记过期数据...');

    // 标记过期优惠券
    console.log('[定时任务] 标记过期优惠券...');
    const couponResult = await CouponService.markExpiredCoupons();
    console.log(`[定时任务] 已标记 ${couponResult.updated} 张过期优惠券`);

    // 标记过期积分
    console.log('[定时任务] 标记过期积分...');
    const pointResult = await PointService.markExpiredPoints();
    console.log(`[定时任务] 已处理 ${pointResult.processed} 个用户的过期积分`);

    console.log('[定时任务] 过期数据标记完成');
    process.exit(0);
  } catch (error) {
    console.error('[定时任务] 标记过期数据失败:', error);
    process.exit(1);
  }
}

// 执行任务
markExpired();
