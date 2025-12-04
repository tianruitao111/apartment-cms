/**
 * 安全加固中间件
 * 包含：数据加密、SQL注入防护、XSS防护、CSRF防护等
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { logger } from '@/utils/logger';

// 加密配置
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const ENCRYPTION_IV_LENGTH = 16;
const ENCRYPTION_ALGORITHM = 'aes-256-cbc';

/**
 * 数据加密工具
 */
export class EncryptionService {
  /**
   * 加密敏感数据
   */
  static encrypt(text: string): string {
    try {
      const iv = crypto.randomBytes(ENCRYPTION_IV_LENGTH);
      const cipher = crypto.createCipheriv(
        ENCRYPTION_ALGORITHM,
        Buffer.from(ENCRYPTION_KEY, 'hex'),
        iv
      );
      
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      logger.error('❌ 加密失败:', error);
      throw new Error('数据加密失败');
    }
  }

  /**
   * 解密敏感数据
   */
  static decrypt(encryptedText: string): string {
    try {
      const parts = encryptedText.split(':');
      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];
      
      const decipher = crypto.createDecipheriv(
        ENCRYPTION_ALGORITHM,
        Buffer.from(ENCRYPTION_KEY, 'hex'),
        iv
      );
      
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      logger.error('❌ 解密失败:', error);
      throw new Error('数据解密失败');
    }
  }

  /**
   * 加密身份证号（保留前6位和后4位）
   */
  static encryptIdCard(idCard: string): string {
    if (!idCard || idCard.length < 10) return idCard;
    
    const prefix = idCard.substring(0, 6);
    const suffix = idCard.substring(idCard.length - 4);
    const middle = '*'.repeat(idCard.length - 10);
    
    return prefix + middle + suffix;
  }

  /**
   * 加密手机号（保留前3位和后4位）
   */
  static encryptPhone(phone: string): string {
    if (!phone || phone.length < 7) return phone;
    
    const prefix = phone.substring(0, 3);
    const suffix = phone.substring(phone.length - 4);
    const middle = '*'.repeat(phone.length - 7);
    
    return prefix + middle + suffix;
  }

  /**
   * 加密银行卡号（保留后4位）
   */
  static encryptBankCard(cardNumber: string): string {
    if (!cardNumber || cardNumber.length < 4) return cardNumber;
    
    const suffix = cardNumber.substring(cardNumber.length - 4);
    const prefix = '*'.repeat(cardNumber.length - 4);
    
    return prefix + suffix;
  }

  /**
   * 生成随机密钥
   */
  static generateKey(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * 生成哈希
   */
  static hash(text: string, algorithm: string = 'sha256'): string {
    return crypto.createHash(algorithm).update(text).digest('hex');
  }

  /**
   * HMAC签名
   */
  static sign(data: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
  }

  /**
   * 验证HMAC签名
   */
  static verifySign(data: string, signature: string, secret: string): boolean {
    const expectedSignature = this.sign(data, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }
}

/**
 * SQL注入防护中间件
 */
export const sqlInjectionProtection = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const suspiciousPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
    /(UNION.*SELECT)/gi,
    /(OR\s+1\s*=\s*1)/gi,
    /(AND\s+1\s*=\s*1)/gi,
    /('|"|;|--|\*|\/\*|\*\/)/g
  ];

  const checkValue = (value: any): boolean => {
    if (typeof value === 'string') {
      return suspiciousPatterns.some(pattern => pattern.test(value));
    }
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).some(checkValue);
    }
    return false;
  };

  // 检查请求参数
  const isSuspicious = 
    checkValue(req.query) ||
    checkValue(req.body) ||
    checkValue(req.params);

  if (isSuspicious) {
    logger.warn('⚠️ 检测到可疑的SQL注入尝试', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      query: req.query,
      body: req.body
    });

    return res.status(400).json({
      success: false,
      message: '请求包含非法字符'
    });
  }

  return next();
};

/**
 * XSS防护中间件
 */
export const xssProtection = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<img[^>]+src[^>]*>/gi
  ];

  const sanitizeValue = (value: any): any => {
    if (typeof value === 'string') {
      let sanitized = value;
      xssPatterns.forEach(pattern => {
        sanitized = sanitized.replace(pattern, '');
      });
      return sanitized
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
    }
    if (typeof value === 'object' && value !== null) {
      const sanitized: any = Array.isArray(value) ? [] : {};
      for (const key in value) {
        sanitized[key] = sanitizeValue(value[key]);
      }
      return sanitized;
    }
    return value;
  };

  // 清理请求数据
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }

  return next();
};

/**
 * API签名验证中间件
 */
export const apiSignatureVerification = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 跳过某些路由
  const skipPaths = ['/api/v1/auth/login', '/api/v1/auth/register', '/health'];
  if (skipPaths.some(path => req.path.startsWith(path))) {
    return next();
  }

  const signature = req.headers['x-signature'] as string;
  const timestamp = req.headers['x-timestamp'] as string;
  const nonce = req.headers['x-nonce'] as string;

  // 开发环境跳过签名验证
  if (process.env.NODE_ENV === 'development') {
    return next();
  }

  if (!signature || !timestamp || !nonce) {
    return res.status(401).json({
      success: false,
      message: '缺少签名信息'
    });
  }

  // 验证时间戳（5分钟内有效）
  const now = Date.now();
  const requestTime = parseInt(timestamp);
  if (Math.abs(now - requestTime) > 5 * 60 * 1000) {
    return res.status(401).json({
      success: false,
      message: '请求已过期'
    });
  }

  // 构建签名字符串
  const method = req.method;
  const path = req.path;
  const body = JSON.stringify(req.body || {});
  const signString = `${method}${path}${body}${timestamp}${nonce}`;

  // 验证签名
  const apiSecret = process.env.API_SECRET || 'default-secret';
  const expectedSignature = EncryptionService.sign(signString, apiSecret);

  if (!EncryptionService.verifySign(signString, signature, apiSecret)) {
    logger.warn('⚠️ API签名验证失败', {
      ip: req.ip,
      path: req.path,
      method: req.method
    });

    return res.status(401).json({
      success: false,
      message: '签名验证失败'
    });
  }

  return next();
};

/**
 * IP白名单中间件
 */
export const ipWhitelist = (whitelist: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp = req.ip || req.connection.remoteAddress || '';

    // 开发环境跳过
    if (process.env.NODE_ENV === 'development') {
      return next();
    }

    if (!whitelist.includes(clientIp)) {
    logger.warn('⚠️ IP不在白名单中', {
      ip: clientIp,
      path: req.path
    });

    return res.status(403).json({
      success: false,
      message: '访问被拒绝'
    });
  }

  return next();
  };
};

/**
 * 请求体大小限制
 */
export const requestSizeLimit = (maxSize: number = 10 * 1024 * 1024) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const contentLength = parseInt(req.headers['content-length'] || '0');

    if (contentLength > maxSize) {
      return res.status(413).json({
        success: false,
        message: '请求体过大'
      });
    }

    return next();
  };
};

/**
 * 敏感操作日志记录
 */
export const sensitiveOperationLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const sensitiveOperations = [
    '/api/v1/users/delete',
    '/api/v1/properties/delete',
    '/api/v1/contracts/delete',
    '/api/v1/finance/refund'
  ];

  if (sensitiveOperations.some(op => req.path.includes(op))) {
    logger.warn('🔐 敏感操作', {
      user: (req as any).user?.id,
      ip: req.ip,
      path: req.path,
      method: req.method,
      body: req.body,
      timestamp: new Date().toISOString()
    });
  }

  return next();
};

/**
 * CORS安全配置
 */
export const corsSecurityConfig = {
  origin: (origin: string | undefined, callback: Function) => {
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'http://localhost:5173'
    ];

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('不允许的来源'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Signature',
    'X-Timestamp',
    'X-Nonce'
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  maxAge: 86400 // 24小时
};

/**
 * 密码强度验证
 */
export const validatePasswordStrength = (password: string): {
  valid: boolean;
  message: string;
  strength: 'weak' | 'medium' | 'strong';
} => {
  if (password.length < 8) {
    return {
      valid: false,
      message: '密码长度至少8位',
      strength: 'weak'
    };
  }

  let strength = 0;
  
  // 包含小写字母
  if (/[a-z]/.test(password)) strength++;
  
  // 包含大写字母
  if (/[A-Z]/.test(password)) strength++;
  
  // 包含数字
  if (/[0-9]/.test(password)) strength++;
  
  // 包含特殊字符
  if (/[^a-zA-Z0-9]/.test(password)) strength++;

  if (strength < 3) {
    return {
      valid: false,
      message: '密码必须包含大小写字母、数字和特殊字符中的至少3种',
      strength: 'weak'
    };
  }

  return {
    valid: true,
    message: '密码强度符合要求',
    strength: strength === 4 ? 'strong' : 'medium'
  };
};

export default {
  EncryptionService,
  sqlInjectionProtection,
  xssProtection,
  apiSignatureVerification,
  ipWhitelist,
  requestSizeLimit,
  sensitiveOperationLogger,
  corsSecurityConfig,
  validatePasswordStrength
};
