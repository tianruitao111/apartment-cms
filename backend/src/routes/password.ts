import { Router } from 'express';
import { 
  requestPasswordReset, 
  validateResetToken, 
  resetPassword, 
  adminResetPassword,
  checkPasswordStrength,
  getPasswordPolicy 
} from '@/controllers/passwordController';
import { authenticateToken, requireAdmin } from '@/middleware/auth';

const router = Router();

/**
 * 请求密码重置
 * POST /api/v1/password/reset-request
 */
router.post('/reset-request', requestPasswordReset);

/**
 * 验证重置令牌
 * POST /api/v1/password/validate-token
 */
router.post('/validate-token', validateResetToken);

/**
 * 重置密码
 * POST /api/v1/password/reset
 */
router.post('/reset', resetPassword);

/**
 * 检查密码强度
 * POST /api/v1/password/check-strength
 */
router.post('/check-strength', checkPasswordStrength);

/**
 * 获取密码策略
 * GET /api/v1/password/policy
 */
router.get('/policy', getPasswordPolicy);

/**
 * 管理员重置用户密码
 * PUT /api/v1/password/admin-reset/:userId
 */
router.put('/admin-reset/:userId', authenticateToken, requireAdmin, adminResetPassword);

export default router;