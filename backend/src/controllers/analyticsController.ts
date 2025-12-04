/**
 * 数据分析控制器
 */

import { Request, Response, NextFunction } from 'express';
import { StatisticsService } from '../services/analytics/statisticsService';

export class AnalyticsController {
  /**
   * 获取运营数据看板
   */
  static async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await StatisticsService.getDashboard();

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
   * 获取趋势数据
   */
  static async getTrendData(req: Request, res: Response, next: NextFunction) {
    try {
      const { days } = req.query;

      const result = await StatisticsService.getTrendData(
        days ? parseInt(days as string) : 30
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
   * 获取用户留存数据
   */
  static async getUserRetention(req: Request, res: Response, next: NextFunction) {
    try {
      const { days } = req.query;

      const result = await StatisticsService.getUserRetention(
        days ? parseInt(days as string) : 30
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
   * RFM模型分析
   */
  static async getRFMAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await StatisticsService.getRFMAnalysis();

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
   * 房源分析
   */
  static async getPropertyAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await StatisticsService.getPropertyAnalysis();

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
   * 财务报表
   */
  static async getFinancialReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.json({
          code: 400,
          message: '请提供开始日期和结束日期',
          data: null
        });
      }

      const result = await StatisticsService.getFinancialReport({
        startDate: new Date(startDate as string),
        endDate: new Date(endDate as string)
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
   * 生成每日统计数据（定时任务调用）
   */
  static async generateDailyStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { date } = req.query;
      const targetDate = date ? new Date(date as string) : new Date();

      const result = await StatisticsService.generateDailyStats(targetDate);

      res.json({
        code: 0,
        message: '生成成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 计算用户留存（定时任务调用）
   */
  static async calculateUserRetention(req: Request, res: Response, next: NextFunction) {
    try {
      const { date } = req.query;
      const cohortDate = date ? new Date(date as string) : new Date();

      const result = await StatisticsService.calculateUserRetention(cohortDate);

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
   * 记录用户行为
   */
  static async logUserBehavior(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const { actionType, actionTarget, targetId, details } = req.body;

      if (!userId) {
        return res.json({
          code: 401,
          message: '未登录',
          data: null
        });
      }

      await StatisticsService.logUserBehavior({
        userId,
        actionType,
        actionTarget,
        targetId,
        details,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        code: 0,
        message: '记录成功',
        data: null
      });
    } catch (error) {
      next(error);
    }
  }
}
