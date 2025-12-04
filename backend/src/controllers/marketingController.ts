/**
 * 营销推广控制器
 */

import { Request, Response, NextFunction } from 'express';
import { CouponService } from '../services/marketing/couponService';
import { PointService } from '../services/marketing/pointService';
import { AppError } from '../utils/errors';

export class MarketingController {
  // ==================== 优惠券相关 ====================

  /**
   * 创建优惠券
   */
  static async createCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const data = {
        ...req.body,
        createdBy: userId
      };

      const result = await CouponService.createCoupon(data);

      res.json({
        code: 0,
        message: '创建成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取优惠券列表
   */
  static async getCoupons(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, type, page, pageSize } = req.query;

      const result = await CouponService.getCoupons({
        status: status as any,
        type: type as string,
        page: page ? parseInt(page as string) : 1,
        pageSize: pageSize ? parseInt(pageSize as string) : 20
      });

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取优惠券详情
   */
  static async getCouponById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await CouponService.getCouponById(parseInt(id));

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 领取优惠券
   */
  static async receiveCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { couponId } = req.body;

      const result = await CouponService.issueCouponToUser(couponId, userId);

      res.json({
        code: 0,
        message: '领取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 批量发放优惠券
   */
  static async batchIssueCoupons(req: Request, res: Response, next: NextFunction) {
    try {
      const { couponId, userIds } = req.body;

      const result = await CouponService.batchIssueCoupons(couponId, userIds);

      res.json({
        code: 0,
        message: '发放完成',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取用户的优惠券
   */
  static async getUserCoupons(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { status } = req.query;

      const result = await CouponService.getUserCoupons(userId, status as string);

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 计算优惠金额
   */
  static async calculateDiscount(req: Request, res: Response, next: NextFunction) {
    try {
      const { userCouponId, orderAmount } = req.body;

      const result = await CouponService.calculateDiscount(userCouponId, orderAmount);

      res.json({
        code: 0,
        message: '计算成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取优惠券统计
   */
  static async getCouponStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await CouponService.getCouponStats(parseInt(id));

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== 积分相关 ====================

  /**
   * 获取用户积分
   */
  static async getUserPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await PointService.getUserPoints(userId);

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 签到
   */
  static async signIn(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await PointService.signIn(userId);

      res.json({
        code: 0,
        message: '签到成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分明细
   */
  static async getPointRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { page, pageSize } = req.query;

      const result = await PointService.getPointRecords(
        userId,
        page ? parseInt(page as string) : 1,
        pageSize ? parseInt(pageSize as string) : 20
      );

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分商品列表
   */
  static async getPointProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize } = req.query;

      const result = await PointService.getPointProducts(
        page ? parseInt(page as string) : 1,
        pageSize ? parseInt(pageSize as string) : 20
      );

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 兑换商品
   */
  static async exchangeProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { productId } = req.body;

      const result = await PointService.exchangeProduct(userId, productId);

      res.json({
        code: 0,
        message: '兑换成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取积分排行榜
   */
  static async getPointsRanking(req: Request, res: Response, next: NextFunction) {
    try {
      const { limit } = req.query;

      const result = await PointService.getPointsRanking(
        limit ? parseInt(limit as string) : 100
      );

      res.json({
        code: 0,
        message: '获取成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}
