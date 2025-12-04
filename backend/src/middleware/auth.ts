import { Request, Response, NextFunction } from 'express';
import { JWTUtils } from '@/utils/jwt';
import { logger } from '@/utils/logger';
import { CacheService } from '@/config/redis';
import { ResourceType, ActionType, hasPermission } from '@/config/permissions';

// 扩展Request接口以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * JWT认证中间件
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = JWTUtils.extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({
        success: false,
        message: '缺少访问令牌',
        code: 'MISSING_TOKEN'
      });
      return;
    }

    // 首先检查Redis中的黑名单
    const isBlacklisted = await CacheService.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      res.status(401).json({
        success: false,
        message: '访问令牌已失效',
        code: 'TOKEN_BLACKLISTED'
      });
      return;
    }

    // 验证令牌
    const user = JWTUtils.verifyAccessToken(token);
    
    // 将用户信息附加到请求对象
    req.user = user;

    // 检查令牌是否即将过期，如果是则添加到响应头
    if (JWTUtils.isTokenExpiringSoon(token)) {
      res.setHeader('X-Token-Expiring-Soon', 'true');
    }

    next();
  } catch (error) {
    logger.warn('认证失败:', error);
    
    let message = '认证失败';
    let code = 'AUTH_FAILED';

    if (error instanceof Error) {
      if (error.message.includes('过期')) {
        message = '访问令牌已过期';
        code = 'TOKEN_EXPIRED';
      } else if (error.message.includes('无效')) {
        message = '无效的访问令牌';
        code = 'INVALID_TOKEN';
      }
    }

    res.status(401).json({
      success: false,
      message,
      code
    });
  }
};

/**
 * 可选认证中间件（令牌存在时验证，不存在时继续）
 */
export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = JWTUtils.extractTokenFromHeader(authHeader);

    if (token) {
      const isBlacklisted = await CacheService.exists(`blacklist:${token}`);
      if (!isBlacklisted) {
        try {
          const user = JWTUtils.verifyAccessToken(token);
          req.user = user;
        } catch (error) {
          // 可选认证失败时不阻止请求，只记录日志
          logger.debug('可选认证失败:', error);
        }
      }
    }

    next();
  } catch (error) {
    logger.debug('可选认证异常:', error);
    next();
  }
};

/**
 * 角色权限检查中间件工厂函数
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: '需要认证',
        code: 'AUTH_REQUIRED'
      });
      return;
    }

    // 将角色转换为小写，不区分大小写检查
    const userRole = req.user.role.toLowerCase();
    const allowedRolesLower = allowedRoles.map(role => role.toLowerCase());

    if (!allowedRolesLower.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: '权限不足',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: allowedRoles,
        current: req.user.role
      });
      return;
    }

    next();
  };
};

/**
 * 管理员权限检查中间件
 */
export const requireAdmin = requireRole('admin');

/**
 * 操作员权限检查中间件
 */
export const requireOperator = requireRole('admin', 'operation');

/**
 * 财务权限检查中间件
 */
export const requireFinance = requireRole('admin', 'finance');

/**
 * 维护权限检查中间件
 */
export const requireMaintenance = requireRole('admin', 'maintenance', 'cleaning');

/**
 * 资源所有者检查中间件（检查用户是否有权限访问特定资源）
 */
export const requireResourceOwner = (_resourceIdParam: string = 'id') => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: '需要认证',
          code: 'AUTH_REQUIRED'
        });
        return;
      }

      const userRole = req.user.role;

      // 管理员可以访问所有资源
      if (userRole.toLowerCase() === 'admin') {
        next();
        return;
      }

      // TODO: 这里需要根据具体的资源类型检查所有权
      // 例如：检查房源是否由当前用户创建，合同是否属于当前用户等
      
      res.status(403).json({
        success: false,
        message: '只能访问自己的资源',
        code: 'RESOURCE_ACCESS_DENIED'
      });
    } catch (error) {
      logger.error('资源所有权检查失败:', error);
      res.status(500).json({
        success: false,
        message: '权限检查失败',
        code: 'PERMISSION_CHECK_FAILED'
      });
    }
  };
};

/**
 * 细粒度权限检查中间件
 * 检查用户是否有权限对特定资源执行特定操作
 * @param resource 资源类型
 * @param action 操作类型
 * @returns Express中间件函数
 */
export const requirePermission = (resource: ResourceType, action: ActionType) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: '需要认证',
        code: 'AUTH_REQUIRED'
      });
      return;
    }

    const userRole = req.user.role;
    
    // 检查用户是否有权限
    const hasAccess = hasPermission(userRole, resource, action);
    
    if (!hasAccess) {
      res.status(403).json({
        success: false,
        message: '权限不足，无法执行此操作',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: {
          resource,
          action
        },
        current: {
          role: userRole
        }
      });
      return;
    }

    next();
  };
};

/**
 * 令牌刷新中间件
 */
export const refreshToken = async (
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        message: '缺少刷新令牌',
        code: 'MISSING_REFRESH_TOKEN'
      });
      return;
    }

    // 验证刷新令牌
    const user = JWTUtils.verifyRefreshToken(refreshToken);

    // 检查刷新令牌是否在黑名单中
    const isBlacklisted = await CacheService.exists(`blacklist:${refreshToken}`);
    if (isBlacklisted) {
      res.status(401).json({
        success: false,
        message: '刷新令牌已失效',
        code: 'REFRESH_TOKEN_BLACKLISTED'
      });
      return;
    }

    // 生成新的令牌对
    const newTokens = JWTUtils.generateTokenPair({
      userId: user.userId,
      username: user.username,
      email: user.email,
      role: user.role,
      merchantId: user.merchantId
    });

    // 将旧的刷新令牌加入黑名单
    await CacheService.set(`blacklist:${refreshToken}`, true, 60 * 60 * 24 * 7); // 7天

    res.json({
      success: true,
      message: '令牌刷新成功',
      data: newTokens
    });
  } catch (error) {
    logger.warn('令牌刷新失败:', error);
    
    let message = '令牌刷新失败';
    let code = 'REFRESH_FAILED';

    if (error instanceof Error) {
      if (error.message.includes('过期')) {
        message = '刷新令牌已过期，请重新登录';
        code = 'REFRESH_TOKEN_EXPIRED';
      } else if (error.message.includes('无效')) {
        message = '无效的刷新令牌';
        code = 'INVALID_REFRESH_TOKEN';
      }
    }

    res.status(401).json({
      success: false,
      message,
      code
    });
  }
};

/**
 * 令牌注销中间件
 */
export const logout = async (
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = JWTUtils.extractTokenFromHeader(authHeader);

    if (token) {
      // 将访问令牌加入黑名单
      const expiration = JWTUtils.getTokenExpiration(token);
      if (expiration) {
        const ttl = Math.floor((expiration.getTime() - Date.now()) / 1000);
        if (ttl > 0) {
          await CacheService.set(`blacklist:${token}`, true, ttl);
        }
      }
    }

    res.json({
      success: true,
      message: '注销成功'
    });
  } catch (error) {
    logger.error('注销失败:', error);
    res.status(500).json({
      success: false,
      message: '注销失败',
      code: 'LOGOUT_FAILED'
    });
  }
};

// 导出别名以兼容不同的命名约定
export const authenticate = authenticateToken;
export const authorize = requireRole;