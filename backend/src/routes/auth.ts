import { Router } from 'express';
import { 
  register, 
  login, 
  getProfile, 
  changePassword, 
  refreshToken, 
  logout,
  verifyToken
} from '@/controllers/authController';
import { authenticateToken } from '@/middleware/auth';
import { validate } from '@/middleware/validationMiddleware';
import { authSchemas } from '@/utils/validationSchemas';

const router = Router();

/**
 * 用户注册
 * POST /api/v1/auth/register
 */
router.post('/register', validate(authSchemas.register), register);

/**
 * 用户登录
 * POST /api/v1/auth/login
 */
router.post('/login', validate(authSchemas.login), login);

/**
 * 微信登录
 * POST /api/v1/auth/wechat
 * 暂时注释，等待Prisma Client类型更新
 */
// router.post('/wechat', wechatLogin);

/**
 * 刷新令牌
 * POST /api/v1/auth/refresh
 */
router.post('/refresh', validate(authSchemas.refreshToken), refreshToken);

/**
 * 用户注销
 * POST /api/v1/auth/logout
 */
router.post('/logout', authenticateToken, logout);

/**
 * 验证令牌
 * POST /api/v1/auth/verify
 */
router.post('/verify', verifyToken);

/**
 * 获取当前用户信息
 * GET /api/v1/auth/me
 */
router.get('/me', authenticateToken, getProfile);

/**
 * 修改密码
 * PUT /api/v1/auth/password
 */
router.put('/password', authenticateToken, validate(authSchemas.changePassword), changePassword);

export default router;