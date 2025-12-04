/**
 * 优惠券服务
 */

import { db } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/errors';

interface CouponCreateData {
  name: string;
  type: 'full_reduction' | 'discount' | 'deduction';
  amount: number;
  minAmount?: number;
  maxDiscount?: number;
  totalCount: number;
  perUserLimit?: number;
  startTime: Date;
  endTime: Date;
  validDays?: number;
  description?: string;
  createdBy: number;
}

interface CouponFilter {
  status?: 'active' | 'inactive';
  type?: string;
  page?: number;
  pageSize?: number;
}

export class CouponService {
  /**
   * 创建优惠券
   */
  static async createCoupon(data: CouponCreateData) {
    const sql = `
      INSERT INTO coupons (
        name, type, amount, min_amount, max_discount,
        total_count, per_user_limit, start_time, end_time,
        valid_days, description, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
      data.name,
      data.type,
      data.amount,
      data.minAmount || 0,
      data.maxDiscount || null,
      data.totalCount,
      data.perUserLimit || 1,
      data.startTime,
      data.endTime,
      data.validDays || 30,
      data.description || '',
      data.createdBy
    ]);

    return { id: (result as any).insertId };
  }

  /**
   * 获取优惠券列表
   */
  static async getCoupons(filter: CouponFilter = {}) {
    const { status, type, page = 1, pageSize = 20 } = filter;
    const offset = (page - 1) * pageSize;

    let sql = 'SELECT * FROM coupons WHERE 1=1';
    const params: any[] = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);

    const [rows] = await db.execute(sql, params);

    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM coupons WHERE 1=1';
    const countParams: any[] = [];

    if (status) {
      countSql += ' AND status = ?';
      countParams.push(status);
    }

    if (type) {
      countSql += ' AND type = ?';
      countParams.push(type);
    }

    const [countRows] = await db.execute(countSql, countParams);
    const total = (countRows as any)[0].total;

    return {
      list: rows,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 获取优惠券详情
   */
  static async getCouponById(id: number) {
    const sql = 'SELECT * FROM coupons WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);

    if ((rows as any[]).length === 0) {
      throw new AppError('优惠券不存在', 404);
    }

    return (rows as any[])[0];
  }

  /**
   * 发放优惠券给用户
   */
  static async issueCouponToUser(couponId: number, userId: number) {
    // 检查优惠券是否存在且有效
    const coupon = await this.getCouponById(couponId);

    if (coupon.status !== 'active') {
      throw new AppError('优惠券已失效', 400);
    }

    const now = new Date();
    if (now < new Date(coupon.start_time) || now > new Date(coupon.end_time)) {
      throw new AppError('优惠券不在有效期内', 400);
    }

    // 检查库存
    if (coupon.received_count >= coupon.total_count) {
      throw new AppError('优惠券已领完', 400);
    }

    // 检查用户领取限制
    const checkSql = `
      SELECT COUNT(*) as count FROM user_coupons
      WHERE user_id = ? AND coupon_id = ?
    `;
    const [checkRows] = await db.execute(checkSql, [userId, couponId]);
    const userReceivedCount = (checkRows as any[])[0].count;

    if (userReceivedCount >= coupon.per_user_limit) {
      throw new AppError(`每人限领${coupon.per_user_limit}张`, 400);
    }

    // 计算过期时间
    const expiredAt = new Date();
    expiredAt.setDate(expiredAt.getDate() + coupon.valid_days);

    // 发放优惠券
    const insertSql = `
      INSERT INTO user_coupons (user_id, coupon_id, expired_at)
      VALUES (?, ?, ?)
    `;
    await db.execute(insertSql, [userId, couponId, expiredAt]);

    // 更新已领取数量
    const updateSql = `
      UPDATE coupons SET received_count = received_count + 1
      WHERE id = ?
    `;
    await db.execute(updateSql, [couponId]);

    return { success: true, message: '领取成功' };
  }

  /**
   * 批量发放优惠券
   */
  static async batchIssueCoupons(couponId: number, userIds: number[]) {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as any[]
    };

    for (const userId of userIds) {
      try {
        await this.issueCouponToUser(couponId, userId);
        results.success++;
      } catch (error: any) {
        results.failed++;
        results.errors.push({
          userId,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * 获取用户的优惠券列表
   */
  static async getUserCoupons(userId: number, status?: string) {
    let sql = `
      SELECT uc.*, c.name, c.type, c.amount, c.min_amount, c.description
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.user_id = ?
    `;
    const params: any[] = [userId];

    if (status) {
      sql += ' AND uc.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY uc.received_at DESC';

    const [rows] = await db.execute(sql, params);
    return rows;
  }

  /**
   * 使用优惠券
   */
  static async useCoupon(userCouponId: number, orderId: number) {
    // 检查优惠券是否可用
    const checkSql = `
      SELECT * FROM user_coupons WHERE id = ? AND status = 'unused'
    `;
    const [rows] = await db.execute(checkSql, [userCouponId]);

    if ((rows as any[]).length === 0) {
      throw new AppError('优惠券不可用', 400);
    }

    const userCoupon = (rows as any[])[0];

    // 检查是否过期
    if (new Date() > new Date(userCoupon.expired_at)) {
      throw new AppError('优惠券已过期', 400);
    }

    // 使用优惠券
    const updateSql = `
      UPDATE user_coupons
      SET status = 'used', used_at = NOW(), order_id = ?
      WHERE id = ?
    `;
    await db.execute(updateSql, [orderId, userCouponId]);

    // 更新优惠券使用数量
    const updateCouponSql = `
      UPDATE coupons SET used_count = used_count + 1
      WHERE id = ?
    `;
    await db.execute(updateCouponSql, [userCoupon.coupon_id]);

    return { success: true };
  }

  /**
   * 计算优惠金额
   */
  static async calculateDiscount(userCouponId: number, orderAmount: number) {
    const sql = `
      SELECT uc.*, c.type, c.amount, c.min_amount, c.max_discount
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.id = ? AND uc.status = 'unused'
    `;
    const [rows] = await db.execute(sql, [userCouponId]);

    if ((rows as any[]).length === 0) {
      throw new AppError('优惠券不可用', 400);
    }

    const coupon = (rows as any[])[0];

    // 检查最低消费
    if (orderAmount < coupon.min_amount) {
      throw new AppError(`订单金额需满${coupon.min_amount}元`, 400);
    }

    let discount = 0;

    switch (coupon.type) {
      case 'full_reduction':
        // 满减券
        discount = coupon.amount;
        break;

      case 'discount':
        // 折扣券
        discount = orderAmount * (1 - coupon.amount / 10);
        if (coupon.max_discount && discount > coupon.max_discount) {
          discount = coupon.max_discount;
        }
        break;

      case 'deduction':
        // 抵扣券
        discount = Math.min(coupon.amount, orderAmount);
        break;
    }

    return {
      discount: Math.round(discount * 100) / 100,
      finalAmount: Math.max(0, orderAmount - discount)
    };
  }

  /**
   * 更新优惠券状态
   */
  static async updateCouponStatus(id: number, status: 'active' | 'inactive') {
    const sql = 'UPDATE coupons SET status = ? WHERE id = ?';
    await db.execute(sql, [status, id]);
    return { success: true };
  }

  /**
   * 定时任务：标记过期优惠券
   */
  static async markExpiredCoupons() {
    const sql = `
      UPDATE user_coupons
      SET status = 'expired'
      WHERE status = 'unused' AND expired_at < NOW()
    `;
    const [result] = await db.execute(sql);
    return { updated: (result as any).affectedRows };
  }

  /**
   * 获取优惠券统计
   */
  static async getCouponStats(couponId: number) {
    const sql = `
      SELECT
        c.name,
        c.total_count,
        c.received_count,
        c.used_count,
        (c.received_count / c.total_count * 100) as receive_rate,
        (c.used_count / c.received_count * 100) as use_rate
      FROM coupons c
      WHERE c.id = ?
    `;
    const [rows] = await db.execute(sql, [couponId]);
    return (rows as any[])[0];
  }
}
