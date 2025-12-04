import { Request, Response, NextFunction } from 'express';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

// Mock错误处理类
class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

// Mock asyncHandler中间件
function asyncHandler(handler: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, next).catch(next);
  };
}

// Mock logger
const logger = {
  info: (message: string, ...args: any[]) => console.log(`[INFO] ${message}`, ...args),
  error: (message: string, ...args: any[]) => console.error(`[ERROR] ${message}`, ...args)
};

// Mock用户数据
interface MockUser {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  status: string;
  password_hash: string;
  reset_token?: string;
  reset_token_expiry?: Date;
  updated_at?: Date;
}

// 模拟数据库和缓存
const mockUsers: MockUser[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@example.com',
    full_name: '管理员',
    status: 'active',
    password_hash: '$2a$12$0000000000000000000000000000000000000000000000000000' // 模拟哈希
  },
  {
    id: '2',
    username: 'user1',
    email: 'user1@example.com',
    full_name: '用户一',
    status: 'active',
    password_hash: '$2a$12$0000000000000000000000000000000000000000000000000000'
  }
];

// 模拟缓存服务
class MockCacheService {
  private cache: Map<string, any> = new Map();
  private ttl: Map<string, number> = new Map();
  
  async set(key: string, value: any, expireSeconds?: number): Promise<void> {
    this.cache.set(key, value);
    if (expireSeconds) {
      this.ttl.set(key, Date.now() + expireSeconds * 1000);
    }
  }
  
  async get(key: string): Promise<any> {
    const expiry = this.ttl.get(key);
    if (expiry && Date.now() > expiry) {
      this.cache.delete(key);
      this.ttl.delete(key);
      return null;
    }
    return this.cache.get(key) || null;
  }
  
  async del(key: string): Promise<void> {
    this.cache.delete(key);
    this.ttl.delete(key);
  }
}

const CacheService = new MockCacheService();

// 模拟邮件服务
class MockEmailService {
  async sendPasswordResetEmail(data: { to: string; name: string; resetUrl: string; expiryHours: number }): Promise<void> {
    logger.info(`[Mock] 密码重置邮件已发送到 ${data.to}`);
  }
  
  async sendPasswordResetSuccessEmail(data: { to: string; name: string }): Promise<void> {
    logger.info(`[Mock] 密码重置成功通知已发送到 ${data.to}`);
  }
}

const EmailService = new MockEmailService();

/**
 * 请求密码重置 - Mock版本
 */
export const requestPasswordReset = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    throw new ValidationError('请提供邮箱地址');
  }

  // 查找用户
  const user = mockUsers.find(u => u.email === email);

  if (!user) {
    // 出于安全考虑，不提示用户是否存在
    logger.info(`密码重置请求（邮箱不存在）: ${email}`);
    
    res.json({
      success: true,
      message: '如果邮箱存在，重置链接将发送到您的邮箱'
    });
    return;
  }

  // 检查用户状态
  if (user.status !== 'active') {
    throw new UnauthorizedError('账户已被禁用，请联系管理员');
  }

  // 生成重置令牌
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
  const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1小时过期

  // 保存重置令牌到mock数据库
  user.reset_token = resetTokenHash;
  user.reset_token_expiry = tokenExpiry;

  // 缓存重置令牌（15分钟过期）
  await CacheService.set(`password_reset:${resetTokenHash}`, {
    userId: user.id,
    email: user.email
  }, 900);

  // 发送重置邮件
  try {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    
    await EmailService.sendPasswordResetEmail({
      to: user.email,
      name: user.full_name || user.username,
      resetUrl,
      expiryHours: 1
    });
    
    logger.info(`密码重置邮件已发送: ${user.email}`);
    
  } catch (error) {
    logger.error(`密码重置邮件发送失败: ${user.email}`, error);
    // 邮件发送失败不影响响应，但需要记录日志
  }

  res.json({
    success: true,
    message: '如果邮箱存在，重置链接将发送到您的邮箱'
  });
});

/**
 * 验证重置令牌 - Mock版本
 */
export const validateResetToken = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.body;

  if (!token) {
    throw new ValidationError('缺少重置令牌');
  }

  // 计算令牌哈希
  const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

  // 先检查缓存
  const cachedToken = await CacheService.get(`password_reset:${resetTokenHash}`);
  
  if (cachedToken) {
    res.json({
      success: true,
      message: '令牌有效',
      data: {
        valid: true,
        email: cachedToken.email
      }
    });
    return;
  }

  // 从mock数据库验证
  const user = mockUsers.find(u => u.reset_token === resetTokenHash);

  if (!user) {
    throw new NotFoundError('无效的重置令牌');
  }

  // 检查令牌是否过期
  if (user.reset_token_expiry && new Date() > new Date(user.reset_token_expiry)) {
    throw new UnauthorizedError('重置令牌已过期');
  }

  // 重新缓存令牌（延长有效期）
  await CacheService.set(`password_reset:${resetTokenHash}`, {
    userId: user.id,
    email: user.email
  }, 900);

  res.json({
    success: true,
    message: '令牌有效',
    data: {
      valid: true,
      email: user.email
    }
  });
});

/**
 * 重置密码 - Mock版本
 */
export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw new ValidationError('缺少重置令牌或新密码');
  }

  if (newPassword.length < 8) {
    throw new ValidationError('新密码长度至少8位');
  }

  // 计算令牌哈希
  const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

  // 验证令牌
  let userInfo;
  
  // 先检查缓存
  const cachedToken = await CacheService.get(`password_reset:${resetTokenHash}`);
  if (cachedToken) {
    userInfo = cachedToken;
  } else {
    // 从mock数据库验证
    const user = mockUsers.find(u => u.reset_token === resetTokenHash);

    if (!user) {
      throw new NotFoundError('无效的重置令牌');
    }

    // 检查令牌是否过期
    if (user.reset_token_expiry && new Date() > new Date(user.reset_token_expiry)) {
      throw new UnauthorizedError('重置令牌已过期');
    }

    userInfo = {
      userId: user.id,
      email: user.email
    };
  }

  // 检查新密码是否与旧密码相同
  const user = mockUsers.find(u => u.id === userInfo.userId);
  if (user) {
    // 由于是mock，我们假设旧密码总是与新密码不同
    // 实际应用中应该比较哈希
  }

  // 加密新密码
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
  const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

  // 更新密码并清除重置令牌
  if (user) {
    user.password_hash = newPasswordHash;
    user.reset_token = undefined;
    user.reset_token_expiry = undefined;
    user.updated_at = new Date();
  }

  // 清除缓存中的令牌
  await CacheService.del(`password_reset:${resetTokenHash}`);
  
  // 清除用户缓存，强制重新登录
  await CacheService.del(`user:${userInfo.userId}`);

  // 发送密码重置成功通知
  try {
    await EmailService.sendPasswordResetSuccessEmail({
      to: userInfo.email,
      name: userInfo.email.split('@')[0]
    });
  } catch (error) {
    logger.error(`密码重置成功通知发送失败: ${userInfo.email}`, error);
  }

  logger.info(`密码重置成功: ${userInfo.email}`);

  res.json({
    success: true,
    message: '密码重置成功'
  });
});

/**
 * 管理员重置用户密码 - Mock版本
 */
export const adminResetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { newPassword } = req.body;

  if (!userId || !newPassword) {
    throw new ValidationError('缺少用户ID或新密码');
  }

  if (newPassword.length < 8) {
    throw new ValidationError('新密码长度至少8位');
  }

  // 检查目标用户是否存在
  const targetUser = mockUsers.find(u => u.id === userId);

  if (!targetUser) {
    throw new NotFoundError('用户不存在');
  }

  // 检查用户状态
  if (targetUser.status !== 'active') {
    throw new UnauthorizedError('目标账户已被禁用');
  }

  // 加密新密码
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
  const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

  // 更新密码
  targetUser.password_hash = newPasswordHash;
  targetUser.updated_at = new Date();

  // 清除用户缓存
  await CacheService.del(`user:${userId}`);

  // 记录管理员操作
  const adminUserId = (req as any).user?.userId || 'system';
  logger.info(`管理员重置用户密码: 管理员=${adminUserId}, 目标用户=${userId}`);

  res.json({
    success: true,
    message: '密码重置成功'
  });
});

/**
 * 检查密码强度
 */
export const checkPasswordStrength = asyncHandler(async (req: Request, res: Response) => {
  const { password } = req.body;

  if (!password) {
    throw new ValidationError('请提供密码');
  }

  // 密码强度检查规则
  const checks = {
    length: password.length >= 8,
    hasLowercase: /[a-z]/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasNumbers: /\d/.test(password),
    hasSpecialChars: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  const passedChecks = Object.values(checks).filter(Boolean).length;
  const totalChecks = Object.keys(checks).length;
  const strength = Math.round((passedChecks / totalChecks) * 100);

  let strengthLevel = '弱';
  if (strength >= 80) strengthLevel = '强';
  else if (strength >= 60) strengthLevel = '中';

  res.json({
    success: true,
    data: {
      strength,
      strengthLevel,
      checks,
      suggestions: passedChecks < totalChecks ? [
        checks.length ? null : '密码长度至少8位',
        checks.hasLowercase ? null : '包含小写字母',
        checks.hasUppercase ? null : '包含大写字母',
        checks.hasNumbers ? null : '包含数字',
        checks.hasSpecialChars ? null : '包含特殊字符'
      ].filter(Boolean) : []
    }
  });
});

/**
 * 获取密码策略信息
 */
export const getPasswordPolicy = asyncHandler(async (req: Request, res: Response) => {
  const policy = {
    minLength: 8,
    requireLowercase: true,
    requireUppercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxAgeDays: 90, // 密码最大使用天数
    historySize: 5, // 记住的密码历史数量
    lockoutAttempts: 5, // 锁定前的尝试次数
    lockoutMinutes: 30 // 锁定时间（分钟）
  };

  res.json({
    success: true,
    data: policy
  });
});