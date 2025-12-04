/**
 * 客服系统路由
 */

import express from 'express';
import { CustomerServiceController } from '../controllers/customerServiceController';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';

const router = express.Router();

// ==================== 在线客服路由 ====================

// 创建客服会话
router.post('/chat/sessions', authMiddleware, CustomerServiceController.createSession);

// 获取会话消息历史
router.get('/chat/sessions/:sessionId/messages', authMiddleware, CustomerServiceController.getSessionMessages);

// 获取用户的会话列表
router.get('/chat/user/sessions', authMiddleware, CustomerServiceController.getUserSessions);

// 获取客服的会话列表（客服）
router.get('/chat/agent/sessions', authMiddleware, CustomerServiceController.getAgentSessions);

// 结束会话
router.post('/chat/sessions/:sessionId/close', authMiddleware, CustomerServiceController.closeSession);

// 转接客服（客服）
router.post('/chat/sessions/:sessionId/transfer', authMiddleware, CustomerServiceController.transferSession);

// 获取客服统计（客服）
router.get('/chat/agent/stats', authMiddleware, CustomerServiceController.getAgentStats);

// 标记消息已读
router.post('/chat/sessions/:sessionId/read', authMiddleware, CustomerServiceController.markMessagesAsRead);

// ==================== FAQ路由 ====================

// 获取FAQ列表
router.get('/faq', CustomerServiceController.getFAQs);

// 搜索FAQ
router.get('/faq/search', CustomerServiceController.searchFAQs);

// 获取FAQ详情
router.get('/faq/:id', CustomerServiceController.getFAQById);

// FAQ反馈
router.post('/faq/feedback', authMiddleware, CustomerServiceController.feedbackFAQ);

// 获取FAQ分类
router.get('/faq/categories', CustomerServiceController.getCategories);

// 获取热门FAQ
router.get('/faq/hot', CustomerServiceController.getHotFAQs);

// 智能推荐FAQ
router.get('/faq/recommend', authMiddleware, CustomerServiceController.recommendFAQs);

// 创建FAQ（管理员）
router.post('/faq', authMiddleware, adminMiddleware, CustomerServiceController.createFAQ);

// 更新FAQ（管理员）
router.put('/faq/:id', authMiddleware, adminMiddleware, CustomerServiceController.updateFAQ);

// 删除FAQ（管理员）
router.delete('/faq/:id', authMiddleware, adminMiddleware, CustomerServiceController.deleteFAQ);

// 获取FAQ统计（管理员）
router.get('/faq/stats/overview', authMiddleware, adminMiddleware, CustomerServiceController.getFAQStats);

export default router;
