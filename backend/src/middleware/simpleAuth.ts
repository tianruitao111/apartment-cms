import { Request, Response, NextFunction } from 'express';

// 扩展Request接口以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * 简单的JWT认证中间件（简化版）
 */
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // 简化版：如果没有认证头，允许继续（开发环境）
      req.user = {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        role: 'admin'
      };
      return next();
    }

    const token = authHeader.substring(7); // 去掉 'Bearer ' 前缀
    
    // 简化版：验证token（开发环境直接通过）
    if (token === 'mock_jwt_token') {
      req.user = {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        role: 'admin'
      };
    } else {
      // 无效的token
      return res.status(401).json({
        success: false,
        message: '无效的访问令牌'
      });
    }

    next();
  } catch (error) {
    console.error('认证中间件错误:', error);
    res.status(500).json({
      success: false,
      message: '认证失败'
    });
  }
};