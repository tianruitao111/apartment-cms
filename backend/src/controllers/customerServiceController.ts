/**
 * 客服系统控制器
 */

import { Request, Response, NextFunction } from 'express';
import { ChatService } from '../services/customer-service/chatService';
import { FAQService } from '../services/customer-service/faqService';

export class CustomerServiceController {
  // ==================== 在线客服相关 ====================

  /**
   * 创建客服会话
   */
  static async createSession(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { source } = req.body;

      const result = await ChatService.createSession(userId, source);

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
   * 获取会话消息历史
   */
  static async getSessionMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { page, pageSize } = req.query;

      const result = await ChatService.getSessionMessages(
        parseInt(sessionId),
        page ? parseInt(page as string) : 1,
        pageSize ? parseInt(pageSize as string) : 50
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
   * 获取用户的会话列表
   */
  static async getUserSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const result = await ChatService.getUserSessions(userId);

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
   * 获取客服的会话列表
   */
  static async getAgentSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const agentId = (req as any).user.id;
      const { status } = req.query;

      const result = await ChatService.getAgentSessions(agentId, status as string);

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
   * 结束会话
   */
  static async closeSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { rating, comment } = req.body;

      const result = await ChatService.closeSession(parseInt(sessionId), {
        rating,
        comment
      });

      res.json({
        code: 0,
        message: '会话已结束',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 转接客服
   */
  static async transferSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { agentId } = req.body;

      const result = await ChatService.transferSession(parseInt(sessionId), agentId);

      res.json({
        code: 0,
        message: '转接成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取客服统计
   */
  static async getAgentStats(req: Request, res: Response, next: NextFunction) {
    try {
      const agentId = (req as any).user.id;
      const { startDate, endDate } = req.query;

      const result = await ChatService.getAgentStats(
        agentId,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined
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
   * 标记消息已读
   */
  static async markMessagesAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { sessionId } = req.params;

      const result = await ChatService.markMessagesAsRead(parseInt(sessionId), userId);

      res.json({
        code: 0,
        message: '标记成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== FAQ相关 ====================

  /**
   * 获取FAQ列表
   */
  static async getFAQs(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId, page, pageSize } = req.query;

      const result = await FAQService.getFAQs(
        categoryId ? parseInt(categoryId as string) : undefined,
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
   * 搜索FAQ
   */
  static async searchFAQs(req: Request, res: Response, next: NextFunction) {
    try {
      const { keyword, page, pageSize } = req.query;

      if (!keyword) {
        return res.json({
          code: 400,
          message: '请输入搜索关键词',
          data: null
        });
      }

      const result = await FAQService.searchFAQs(
        keyword as string,
        page ? parseInt(page as string) : 1,
        pageSize ? parseInt(pageSize as string) : 10
      );

      res.json({
        code: 0,
        message: '搜索成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取FAQ详情
   */
  static async getFAQById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await FAQService.getFAQById(parseInt(id));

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
   * FAQ反馈
   */
  static async feedbackFAQ(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { faqId, isHelpful, comment } = req.body;

      const result = await FAQService.feedbackFAQ(faqId, userId, isHelpful, comment);

      res.json({
        code: 0,
        message: '反馈成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取FAQ分类
   */
  static async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await FAQService.getCategories();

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
   * 获取热门FAQ
   */
  static async getHotFAQs(req: Request, res: Response, next: NextFunction) {
    try {
      const { limit } = req.query;

      const result = await FAQService.getHotFAQs(
        limit ? parseInt(limit as string) : 10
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
   * 智能推荐FAQ
   */
  static async recommendFAQs(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user.id;
      const { limit } = req.query;

      const result = await FAQService.recommendFAQs(
        userId,
        limit ? parseInt(limit as string) : 5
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
   * 创建FAQ（管理员）
   */
  static async createFAQ(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await FAQService.createFAQ(req.body);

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
   * 更新FAQ（管理员）
   */
  static async updateFAQ(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await FAQService.updateFAQ(parseInt(id), req.body);

      res.json({
        code: 0,
        message: '更新成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 删除FAQ（管理员）
   */
  static async deleteFAQ(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await FAQService.deleteFAQ(parseInt(id));

      res.json({
        code: 0,
        message: '删除成功',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取FAQ统计
   */
  static async getFAQStats(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await FAQService.getFAQStats();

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
