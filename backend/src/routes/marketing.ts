/**
 * 营销推广路由
 */

import express from 'express';
import { MarketingController } from '../controllers/marketingController';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';

const router = express.Router();

// ==================== 优惠券路由 ====================

// 创建优惠券（管理员）
router.post('/coupons', authMiddleware, adminMiddleware, MarketingController.createCoupon);

// 获取优惠券列表
router.get('/coupons', MarketingController.getCoupons);

// 获取优惠券详情
router.get('/coupons/:id', MarketingController.getCouponById);

// 领取优惠券
router.post('/coupons/receive', authMiddleware, MarketingController.receiveCoupon);

// 批量发放优惠券（管理员）
router.post('/coupons/batch-issue', authMiddleware, adminMiddleware, MarketingController.batchIssueCoupons);

// 获取用户的优惠券
router.get('/user/coupons', authMiddleware, MarketingController.getUserCoupons);

// 计算优惠金额
router.post('/coupons/calculate-discount', authMiddleware, MarketingController.calculateDiscount);

// 获取优惠券统计（管理员）
router.get('/coupons/:id/stats', authMiddleware, adminMiddleware, MarketingController.getCouponStats);

// ==================== 积分路由 ====================

// 获取用户积分
router.get('/points', authMiddleware, MarketingController.getUserPoints);

// 签到
router.post('/points/sign-in', authMiddleware, MarketingController.signIn);

// 获取积分明细
router.get('/points/records', authMiddleware, MarketingController.getPointRecords);

// 获取积分商品列表
router.get('/points/products', MarketingController.getPointProducts);

// 兑换商品
router.post('/points/exchange', authMiddleware, MarketingController.exchangeProduct);

// 获取积分排行榜
router.get('/points/ranking', MarketingController.getPointsRanking);

export default router;
