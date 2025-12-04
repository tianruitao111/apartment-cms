import express from 'express';
import { 
  getMerchants, 
  getMerchant, 
  createMerchant, 
  updateMerchant, 
  deleteMerchant, 
  updateMerchantStatus, 
  getMerchantStats 
} from '../controllers/merchantController';
import { 
  getMerchantPlans, 
  getMerchantPlan, 
  createMerchantPlan, 
  updateMerchantPlan, 
  deleteMerchantPlan, 
  updateMerchantPlanStatus 
} from '../controllers/merchantPlanController';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';

const router = express.Router();

// ==================== 商家管理路由 ====================

// 获取商家列表（带分页和筛选）
router.get('/merchants', authMiddleware, adminMiddleware, getMerchants);

// 获取单个商家详情
router.get('/merchants/:id', authMiddleware, adminMiddleware, getMerchant);

// 创建商家
router.post('/merchants', authMiddleware, adminMiddleware, createMerchant);

// 更新商家信息
router.put('/merchants/:id', authMiddleware, adminMiddleware, updateMerchant);

// 删除商家
router.delete('/merchants/:id', authMiddleware, adminMiddleware, deleteMerchant);

// 更新商家状态
router.put('/merchants/:id/status', authMiddleware, adminMiddleware, updateMerchantStatus);

// 获取商家统计数据
router.get('/merchants/:id/stats', authMiddleware, adminMiddleware, getMerchantStats);

// ==================== 商家套餐路由 ====================

// 获取商家套餐列表
router.get('/plans', authMiddleware, adminMiddleware, getMerchantPlans);

// 获取单个商家套餐详情
router.get('/plans/:id', authMiddleware, adminMiddleware, getMerchantPlan);

// 创建商家套餐
router.post('/plans', authMiddleware, adminMiddleware, createMerchantPlan);

// 更新商家套餐
router.put('/plans/:id', authMiddleware, adminMiddleware, updateMerchantPlan);

// 删除商家套餐
router.delete('/plans/:id', authMiddleware, adminMiddleware, deleteMerchantPlan);

// 更新商家套餐状态
router.put('/plans/:id/status', authMiddleware, adminMiddleware, updateMerchantPlanStatus);

// ==================== 商家用户路由 ====================

// 注意：商家用户相关API将在后续开发

export default router;