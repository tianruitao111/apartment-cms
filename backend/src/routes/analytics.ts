/**
 * 数据分析路由
 */

import express from 'express';
import { AnalyticsController } from '../controllers/analyticsController';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';

const router = express.Router();

// 所有数据分析接口都需要管理员权限
router.use(authMiddleware, adminMiddleware);

// 获取运营数据看板
router.get('/dashboard', AnalyticsController.getDashboard);

// 获取趋势数据
router.get('/trend', AnalyticsController.getTrendData);

// 获取用户留存数据
router.get('/retention', AnalyticsController.getUserRetention);

// RFM模型分析
router.get('/rfm', AnalyticsController.getRFMAnalysis);

// 房源分析
router.get('/property', AnalyticsController.getPropertyAnalysis);

// 财务报表
router.get('/financial', AnalyticsController.getFinancialReport);

// 生成每日统计数据（定时任务调用）
router.post('/generate-daily-stats', AnalyticsController.generateDailyStats);

// 计算用户留存（定时任务调用）
router.post('/calculate-retention', AnalyticsController.calculateUserRetention);

// 记录用户行为（公开接口，用于前端埋点）
router.post('/log-behavior', AnalyticsController.logUserBehavior);

export default router;
