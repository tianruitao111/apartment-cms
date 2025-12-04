import { Router } from 'express';
import { asyncHandler } from '@/middleware/errorHandler';
import { authenticateToken, requireAdmin } from '@/middleware/auth';

const router = Router();

// 用户相关路由占位符
router.get('/', authenticateToken, requireAdmin, asyncHandler(async (req: any, res: any) => {
  res.json({
    success: true,
    message: '用户列表API待实现',
    data: []
  });
}));

export default router;