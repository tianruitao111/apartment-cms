/**
 * 积分服务
 */

import { db } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/errors';

interface PointEarnData {
  userId: number;
  points: number;
  source: string;
  sourceId?: number;
  description?: string;
}

export class PointService {
  /**
   * 初始化用户积分账户
   */
  static async initUserPoints(userId: number) {
    const checkSql = 'SELECT id FROM user_points WHERE user_id = ?';
    const [rows] = await db.execute(checkSql, [userId]);

    if ((rows as any[]).length === 0) {
      const insertSql = `
        INSERT INTO user_points (user_id, total_points, available_points)
        VALUES (?, 0, 0)
      `;
      await db.execute(insertSql, [userId]);
    }
  }

  /**
   * 获取用户积分
   */
  static async getUserPoints(userId: number) {
    await this.initUserPoints(userId);

    const sql = 'SELECT * FROM user_points WHERE user_id = ?';
    const [rows] = await db.execute(sql, [userId]);
    return (rows as any[])[0];
  }

  /**
   * 赚取积分
   */
  static async earnPoints(data: PointEarnData) {
    const { userId, points, source, sourceId, description } = data;

    if (points <= 0) {
      throw new AppError('积分必须大于0', 400);
    }

    await this.initUserPoints(userId);

    // 开启事务
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // 更新用户积分
      const updateSql = `
        UPDATE user_points
        SET total_points = total_points + ?,
            available_points = available_points + ?
        WHERE user_id = ?
      `;
      await connection.execute(updateSql, [points, points, userId]);

      // 获取更新后的余额
      const balanceSql = 'SELECT available_points FROM user_points WHERE user_id = ?';
      const [balanceRows] = await connection.execute(balanceSql, [userId]);
      const balance = (balanceRows as any[])[0].available_points;

      // 记录积分明细
      const expiredAt = new Date();
      expiredAt.setFullYear(expiredAt.getFullYear() + 1); // 积分1年后过期

      const recordSql = `
        INSERT INTO point_records (
          user_id, type, points, balance, source, source_id, description, expired_at
        ) VALUES (?, 'earn', ?, ?, ?, ?, ?, ?)
      `;
      await connection.execute(recordSql, [
        userId, points, balance, source, sourceId || null, description || '', expiredAt
      ]);

      await connection.commit();

      return { success: true, balance };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 消费积分
   */
  static async spendPoints(userId: number, points: number, source: string, description?: string) {
    if (points <= 0) {
      throw new AppError('积分必须大于0', 400);
    }

    const userPoints = await this.getUserPoints(userId);

    if (userPoints.available_points < points) {
      throw new AppError('积分不足', 400);
    }

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // 更新用户积分
      const updateSql = `
        UPDATE user_points
        SET available_points = available_points - ?,
            used_points = used_points + ?
        WHERE user_id = ?
      `;
      await connection.execute(updateSql, [points, points, userId]);

      // 获取更新后的余额
      const balanceSql = 'SELECT available_points FROM user_points WHERE user_id = ?';
      const [balanceRows] = await connection.execute(balanceSql, [userId]);
      const balance = (balanceRows as any[])[0].available_points;

      // 记录积分明细
      const recordSql = `
        INSERT INTO point_records (
          user_id, type, points, balance, source, description
        ) VALUES (?, 'spend', ?, ?, ?, ?)
      `;
      await connection.execute(recordSql, [
        userId, -points, balance, source, description || ''
      ]);

      await connection.commit();

      return { success: true, balance };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 签到赚积分
   */
  static async signIn(userId: number) {
    // 检查今天是否已签到
    const cacheKey = `sign_in:${userId}:${new Date().toISOString().split('T')[0]}`;
    const hasSignedIn = await redis.get(cacheKey);

    if (hasSignedIn) {
      throw new AppError('今天已经签到过了', 400);
    }

    // 获取签到规则
    const ruleSql = `
      SELECT points FROM point_rules
      WHERE type = 'sign_in' AND status = 'active'
      LIMIT 1
    `;
    const [ruleRows] = await db.execute(ruleSql);

    if ((ruleRows as any[]).length === 0) {
      throw new AppError('签到规则未配置', 500);
    }

    const points = (ruleRows as any[])[0].points;

    // 赚取积分
    await this.earnPoints({
      userId,
      points,
      source: 'sign_in',
      description: '每日签到'
    });

    // 标记已签到
    await redis.setex(cacheKey, 86400, '1'); // 24小时过期

    return { success: true, points };
  }

  /**
   * 获取积分明细
   */
  static async getPointRecords(userId: number, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;

    const sql = `
      SELECT * FROM point_records
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(sql, [userId, pageSize, offset]);

    // 获取总数
    const countSql = 'SELECT COUNT(*) as total FROM point_records WHERE user_id = ?';
    const [countRows] = await db.execute(countSql, [userId]);
    const total = (countRows as any[])[0].total;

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
   * 兑换商品
   */
  static async exchangeProduct(userId: number, productId: number) {
    // 获取商品信息
    const productSql = `
      SELECT * FROM point_products
      WHERE id = ? AND status = 'active'
    `;
    const [productRows] = await db.execute(productSql, [productId]);

    if ((productRows as any[]).length === 0) {
      throw new AppError('商品不存在或已下架', 404);
    }

    const product = (productRows as any[])[0];

    // 检查库存
    if (product.stock <= 0) {
      throw new AppError('商品已兑完', 400);
    }

    // 检查积分是否足够
    const userPoints = await this.getUserPoints(userId);
    if (userPoints.available_points < product.points_required) {
      throw new AppError('积分不足', 400);
    }

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // 扣除积分
      await this.spendPoints(
        userId,
        product.points_required,
        'exchange',
        `兑换商品：${product.name}`
      );

      // 减少库存
      const updateStockSql = `
        UPDATE point_products
        SET stock = stock - 1, exchanged_count = exchanged_count + 1
        WHERE id = ? AND stock > 0
      `;
      const [result] = await connection.execute(updateStockSql, [productId]);

      if ((result as any).affectedRows === 0) {
        throw new AppError('商品库存不足', 400);
      }

      // 记录兑换
      const exchangeSql = `
        INSERT INTO point_exchanges (user_id, product_id, points_spent, status)
        VALUES (?, ?, ?, 'pending')
      `;
      await connection.execute(exchangeSql, [userId, productId, product.points_required]);

      await connection.commit();

      return { success: true, message: '兑换成功' };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 获取积分商品列表
   */
  static async getPointProducts(page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;

    const sql = `
      SELECT * FROM point_products
      WHERE status = 'active' AND stock > 0
      ORDER BY points_required ASC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(sql, [pageSize, offset]);

    const countSql = `
      SELECT COUNT(*) as total FROM point_products
      WHERE status = 'active' AND stock > 0
    `;
    const [countRows] = await db.execute(countSql);
    const total = (countRows as any[])[0].total;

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
   * 定时任务：标记过期积分
   */
  static async markExpiredPoints() {
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // 查找过期积分
      const findSql = `
        SELECT user_id, SUM(points) as expired_points
        FROM point_records
        WHERE type = 'earn' AND expired_at < NOW()
        AND id NOT IN (
          SELECT source_id FROM point_records WHERE type = 'expire' AND source_id IS NOT NULL
        )
        GROUP BY user_id
      `;
      const [expiredRows] = await connection.execute(findSql);

      for (const row of expiredRows as any[]) {
        const { user_id, expired_points } = row;

        // 扣除过期积分
        const updateSql = `
          UPDATE user_points
          SET available_points = available_points - ?,
              expired_points = expired_points + ?
          WHERE user_id = ?
        `;
        await connection.execute(updateSql, [expired_points, expired_points, user_id]);

        // 记录过期
        const recordSql = `
          INSERT INTO point_records (user_id, type, points, balance, source, description)
          SELECT ?, 'expire', ?, available_points, 'system', '积分过期'
          FROM user_points WHERE user_id = ?
        `;
        await connection.execute(recordSql, [user_id, -expired_points, user_id]);
      }

      await connection.commit();

      return { processed: (expiredRows as any[]).length };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * 获取积分排行榜
   */
  static async getPointsRanking(limit = 100) {
    const sql = `
      SELECT up.user_id, up.total_points, u.username, u.avatar
      FROM user_points up
      JOIN users u ON up.user_id = u.id
      ORDER BY up.total_points DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [limit]);
    return rows;
  }
}
