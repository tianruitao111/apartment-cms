/**
 * 定时任务：生成每日统计数据
 * 建议每天凌晨1点执行
 */

const { StatisticsService } = require('../dist/services/analytics/statisticsService');

async function generateDailyStats() {
  try {
    console.log('[定时任务] 开始生成每日统计数据...');

    // 生成昨天的统计数据
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const result = await StatisticsService.generateDailyStats(yesterday);

    console.log(`[定时任务] 统计数据生成成功: ${result.date}`);

    // 计算用户留存
    console.log('[定时任务] 开始计算用户留存...');
    const retentionResult = await StatisticsService.calculateUserRetention(yesterday);

    console.log(`[定时任务] 用户留存计算完成: ${retentionResult.cohortDate}, 用户数: ${retentionResult.totalUsers}`);

    process.exit(0);
  } catch (error) {
    console.error('[定时任务] 生成统计数据失败:', error);
    process.exit(1);
  }
}

// 执行任务
generateDailyStats();
