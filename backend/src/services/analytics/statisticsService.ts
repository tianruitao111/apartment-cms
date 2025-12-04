/**
 * 数据统计分析服务
 */

import { db } from '../../config/database';
import { redis } from '../../config/redis';

interface DateRange {
  startDate: Date;
  endDate: Date;
}

export class StatisticsService {
  /**
   * 生成每日统计数据
   */
  static async generateDailyStats(date: Date) {
    const dateStr = date.toISOString().split('T')[0];
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const connection = await db.getConnection();

    try {
      // 用户数据
      const userStatsSql = `
        SELECT
          COUNT(CASE WHEN DATE(created_at) = ? THEN 1 END) as new_users,
          COUNT(CASE WHEN DATE(last_login_at) = ? THEN 1 END) as active_users,
          COUNT(*) as total_users
        FROM users
        WHERE created_at <= ?
      `;
      const [userRows] = await connection.execute(userStatsSql, [dateStr, dateStr, nextDate]);
      const userStats = (userRows as any[])[0];

      // 房源数据
      const propertyStatsSql = `
        SELECT
          COUNT(CASE WHEN DATE(created_at) = ? THEN 1 END) as new_properties,
          COUNT(CASE WHEN status = 'rented' THEN 1 END) as rented_properties,
          COUNT(CASE WHEN status = 'available' THEN 1 END) as vacant_properties,
          COUNT(*) as total_properties
        FROM properties
        WHERE created_at <= ?
      `;
      const [propertyRows] = await connection.execute(propertyStatsSql, [dateStr, nextDate]);
      const propertyStats = (propertyRows as any[])[0];

      // 订单数据
      const orderStatsSql = `
        SELECT
          COUNT(CASE WHEN DATE(created_at) = ? THEN 1 END) as new_orders,
          COUNT(CASE WHEN status = 'completed' AND DATE(updated_at) = ? THEN 1 END) as completed_orders,
          COUNT(CASE WHEN status = 'cancelled' AND DATE(updated_at) = ? THEN 1 END) as cancelled_orders,
          COALESCE(SUM(CASE WHEN DATE(created_at) = ? THEN total_amount ELSE 0 END), 0) as order_amount
        FROM orders
        WHERE created_at <= ?
      `;
      const [orderRows] = await connection.execute(orderStatsSql, [
        dateStr, dateStr, dateStr, dateStr, nextDate
      ]);
      const orderStats = (orderRows as any[])[0];

      // 财务数据
      const financeStatsSql = `
        SELECT
          COALESCE(SUM(CASE WHEN type = 'income' AND DATE(created_at) = ? THEN amount ELSE 0 END), 0) as revenue,
          COALESCE(SUM(CASE WHEN type = 'expense' AND DATE(created_at) = ? THEN amount ELSE 0 END), 0) as expense
        FROM transactions
        WHERE DATE(created_at) = ?
      `;
      const [financeRows] = await connection.execute(financeStatsSql, [dateStr, dateStr, dateStr]);
      const financeStats = (financeRows as any[])[0];
      const profit = financeStats.revenue - financeStats.expense;

      // 客服数据
      const customerServiceStatsSql = `
        SELECT
          COUNT(CASE WHEN DATE(started_at) = ? THEN 1 END) as new_sessions,
          AVG(CASE WHEN DATE(started_at) = ? AND ended_at IS NOT NULL
            THEN TIMESTAMPDIFF(SECOND, started_at, ended_at) END) as avg_response_time,
          AVG(CASE WHEN DATE(started_at) = ? THEN satisfaction_rating END) as satisfaction_score
        FROM customer_sessions
        WHERE DATE(started_at) = ?
      `;
      const [csRows] = await connection.execute(customerServiceStatsSql, [
        dateStr, dateStr, dateStr, dateStr
      ]);
      const csStats = (csRows as any[])[0];

      // 插入或更新统计数据
      const insertSql = `
        INSERT INTO daily_statistics (
          stat_date, new_users, active_users, total_users,
          new_properties, rented_properties, vacant_properties, total_properties,
          new_orders, completed_orders, cancelled_orders, order_amount,
          revenue, expense, profit,
          new_sessions, avg_response_time, satisfaction_score
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          new_users = VALUES(new_users),
          active_users = VALUES(active_users),
          total_users = VALUES(total_users),
          new_properties = VALUES(new_properties),
          rented_properties = VALUES(rented_properties),
          vacant_properties = VALUES(vacant_properties),
          total_properties = VALUES(total_properties),
          new_orders = VALUES(new_orders),
          completed_orders = VALUES(completed_orders),
          cancelled_orders = VALUES(cancelled_orders),
          order_amount = VALUES(order_amount),
          revenue = VALUES(revenue),
          expense = VALUES(expense),
          profit = VALUES(profit),
          new_sessions = VALUES(new_sessions),
          avg_response_time = VALUES(avg_response_time),
          satisfaction_score = VALUES(satisfaction_score)
      `;

      await connection.execute(insertSql, [
        dateStr,
        userStats.new_users,
        userStats.active_users,
        userStats.total_users,
        propertyStats.new_properties,
        propertyStats.rented_properties,
        propertyStats.vacant_properties,
        propertyStats.total_properties,
        orderStats.new_orders,
        orderStats.completed_orders,
        orderStats.cancelled_orders,
        orderStats.order_amount,
        financeStats.revenue,
        financeStats.expense,
        profit,
        csStats.new_sessions || 0,
        csStats.avg_response_time || 0,
        csStats.satisfaction_score || 0
      ]);

      return { success: true, date: dateStr };
    } finally {
      connection.release();
    }
  }

  /**
   * 获取运营数据看板
   */
  static async getDashboard() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // 今日数据
    const todaySql = 'SELECT * FROM daily_statistics WHERE stat_date = ?';
    const [todayRows] = await db.execute(todaySql, [today]);
    const todayStats = (todayRows as any[])[0] || {};

    // 昨日数据
    const yesterdaySql = 'SELECT * FROM daily_statistics WHERE stat_date = ?';
    const [yesterdayRows] = await db.execute(yesterdaySql, [yesterdayStr]);
    const yesterdayStats = (yesterdayRows as any[])[0] || {};

    // 计算增长率
    const calculateGrowth = (today: number, yesterday: number) => {
      if (!yesterday) return 0;
      return ((today - yesterday) / yesterday * 100).toFixed(2);
    };

    return {
      users: {
        new: todayStats.new_users || 0,
        active: todayStats.active_users || 0,
        total: todayStats.total_users || 0,
        newGrowth: calculateGrowth(todayStats.new_users, yesterdayStats.new_users),
        activeGrowth: calculateGrowth(todayStats.active_users, yesterdayStats.active_users)
      },
      properties: {
        new: todayStats.new_properties || 0,
        rented: todayStats.rented_properties || 0,
        vacant: todayStats.vacant_properties || 0,
        total: todayStats.total_properties || 0,
        occupancyRate: todayStats.total_properties
          ? ((todayStats.rented_properties / todayStats.total_properties) * 100).toFixed(2)
          : 0
      },
      orders: {
        new: todayStats.new_orders || 0,
        completed: todayStats.completed_orders || 0,
        cancelled: todayStats.cancelled_orders || 0,
        amount: todayStats.order_amount || 0,
        conversionRate: todayStats.new_orders
          ? ((todayStats.completed_orders / todayStats.new_orders) * 100).toFixed(2)
          : 0
      },
      finance: {
        revenue: todayStats.revenue || 0,
        expense: todayStats.expense || 0,
        profit: todayStats.profit || 0,
        revenueGrowth: calculateGrowth(todayStats.revenue, yesterdayStats.revenue)
      },
      customerService: {
        sessions: todayStats.new_sessions || 0,
        avgResponseTime: todayStats.avg_response_time || 0,
        satisfaction: todayStats.satisfaction_score || 0
      }
    };
  }

  /**
   * 获取趋势数据
   */
  static async getTrendData(days = 30) {
    const sql = `
      SELECT * FROM daily_statistics
      WHERE stat_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      ORDER BY stat_date ASC
    `;
    const [rows] = await db.execute(sql, [days]);
    return rows;
  }

  /**
   * 用户留存分析
   */
  static async calculateUserRetention(cohortDate: Date) {
    const cohortDateStr = cohortDate.toISOString().split('T')[0];

    // 获取该批次用户
    const usersSql = `
      SELECT id FROM users
      WHERE DATE(created_at) = ?
    `;
    const [userRows] = await db.execute(usersSql, [cohortDateStr]);
    const totalUsers = (userRows as any[]).length;

    if (totalUsers === 0) {
      return { cohortDate: cohortDateStr, totalUsers: 0, retention: [] };
    }

    const userIds = (userRows as any[]).map((row: any) => row.id);

    // 计算不同天数的留存
    const retentionDays = [1, 3, 7, 14, 30];
    const retention = [];

    for (const dayOffset of retentionDays) {
      const targetDate = new Date(cohortDate);
      targetDate.setDate(targetDate.getDate() + dayOffset);
      const targetDateStr = targetDate.toISOString().split('T')[0];

      const retainedSql = `
        SELECT COUNT(DISTINCT user_id) as retained_users
        FROM user_behavior_logs
        WHERE user_id IN (?) AND DATE(created_at) = ?
      `;
      const [retainedRows] = await db.execute(retainedSql, [userIds, targetDateStr]);
      const retainedUsers = (retainedRows as any[])[0].retained_users;
      const retentionRate = ((retainedUsers / totalUsers) * 100).toFixed(2);

      retention.push({
        dayOffset,
        retainedUsers,
        retentionRate
      });

      // 保存到数据库
      const insertSql = `
        INSERT INTO user_retention (cohort_date, day_offset, total_users, retained_users, retention_rate)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          retained_users = VALUES(retained_users),
          retention_rate = VALUES(retention_rate)
      `;
      await db.execute(insertSql, [
        cohortDateStr, dayOffset, totalUsers, retainedUsers, retentionRate
      ]);
    }

    return {
      cohortDate: cohortDateStr,
      totalUsers,
      retention
    };
  }

  /**
   * 获取用户留存数据
   */
  static async getUserRetention(days = 30) {
    const sql = `
      SELECT * FROM user_retention
      WHERE cohort_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      ORDER BY cohort_date DESC, day_offset ASC
    `;
    const [rows] = await db.execute(sql, [days]);
    return rows;
  }

  /**
   * RFM模型分析
   */
  static async getRFMAnalysis() {
    const sql = `
      SELECT
        u.id,
        u.username,
        DATEDIFF(NOW(), MAX(o.created_at)) as recency,
        COUNT(o.id) as frequency,
        SUM(o.total_amount) as monetary
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id AND o.status = 'completed'
      GROUP BY u.id
      HAVING frequency > 0
      ORDER BY monetary DESC
    `;
    const [rows] = await db.execute(sql);

    // 简单的RFM评分（1-5分）
    const users = rows as any[];
    const rfmScores = users.map((user: any) => {
      const rScore = user.recency <= 30 ? 5 : user.recency <= 60 ? 4 : user.recency <= 90 ? 3 : user.recency <= 180 ? 2 : 1;
      const fScore = user.frequency >= 10 ? 5 : user.frequency >= 7 ? 4 : user.frequency >= 5 ? 3 : user.frequency >= 3 ? 2 : 1;
      const mScore = user.monetary >= 10000 ? 5 : user.monetary >= 5000 ? 4 : user.monetary >= 2000 ? 3 : user.monetary >= 1000 ? 2 : 1;

      return {
        ...user,
        rScore,
        fScore,
        mScore,
        totalScore: rScore + fScore + mScore,
        segment: this.getRFMSegment(rScore, fScore, mScore)
      };
    });

    return rfmScores;
  }

  /**
   * 获取RFM用户分群
   */
  private static getRFMSegment(r: number, f: number, m: number): string {
    if (r >= 4 && f >= 4 && m >= 4) return '重要价值客户';
    if (r >= 4 && f >= 3 && m >= 3) return '重要发展客户';
    if (r >= 3 && f >= 4 && m >= 4) return '重要保持客户';
    if (r >= 3 && f >= 3 && m >= 3) return '重要挽留客户';
    if (r <= 2 && f >= 4 && m >= 4) return '一般价值客户';
    if (r <= 2 && f >= 3 && m >= 3) return '一般发展客户';
    if (r >= 3 && f <= 2 && m <= 2) return '一般保持客户';
    return '一般挽留客户';
  }

  /**
   * 房源分析
   */
  static async getPropertyAnalysis() {
    // 房源热度分析
    const hotnessSql = `
      SELECT
        p.id,
        p.title,
        p.price,
        COUNT(DISTINCT ubl.user_id) as view_count,
        COUNT(DISTINCT c.id) as contract_count
      FROM properties p
      LEFT JOIN user_behavior_logs ubl ON p.id = ubl.target_id AND ubl.action_type = 'view_property'
      LEFT JOIN contracts c ON p.id = c.property_id
      GROUP BY p.id
      ORDER BY view_count DESC
      LIMIT 20
    `;
    const [hotnessRows] = await db.execute(hotnessSql);

    // 区域分析
    const areaSql = `
      SELECT
        city,
        district,
        COUNT(*) as property_count,
        AVG(price) as avg_price,
        SUM(CASE WHEN status = 'rented' THEN 1 ELSE 0 END) as rented_count
      FROM properties
      GROUP BY city, district
      ORDER BY property_count DESC
    `;
    const [areaRows] = await db.execute(areaSql);

    // 价格分布
    const priceSql = `
      SELECT
        CASE
          WHEN price < 1000 THEN '0-1000'
          WHEN price < 2000 THEN '1000-2000'
          WHEN price < 3000 THEN '2000-3000'
          WHEN price < 5000 THEN '3000-5000'
          ELSE '5000+'
        END as price_range,
        COUNT(*) as count
      FROM properties
      GROUP BY price_range
      ORDER BY price_range
    `;
    const [priceRows] = await db.execute(priceSql);

    return {
      hotness: hotnessRows,
      area: areaRows,
      priceDistribution: priceRows
    };
  }

  /**
   * 财务报表
   */
  static async getFinancialReport(range: DateRange) {
    const sql = `
      SELECT
        DATE(created_at) as date,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as revenue,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as profit
      FROM transactions
      WHERE DATE(created_at) BETWEEN ? AND ?
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;
    const [rows] = await db.execute(sql, [range.startDate, range.endDate]);

    // 计算总计
    const totalSql = `
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_revenue,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expense,
        SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as total_profit
      FROM transactions
      WHERE DATE(created_at) BETWEEN ? AND ?
    `;
    const [totalRows] = await db.execute(totalSql, [range.startDate, range.endDate]);

    return {
      daily: rows,
      summary: (totalRows as any[])[0]
    };
  }

  /**
   * 记录用户行为
   */
  static async logUserBehavior(data: {
    userId: number;
    actionType: string;
    actionTarget?: string;
    targetId?: number;
    details?: any;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const sql = `
      INSERT INTO user_behavior_logs (
        user_id, action_type, action_target, target_id, details, ip_address, user_agent
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await db.execute(sql, [
      data.userId,
      data.actionType,
      data.actionTarget || null,
      data.targetId || null,
      JSON.stringify(data.details || {}),
      data.ipAddress || null,
      data.userAgent || null
    ]);
  }
}
