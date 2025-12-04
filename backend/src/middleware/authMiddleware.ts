import { Request, Response, NextFunction } from 'express';

/**
 * 简单的认证中间件（简化版）
 * 在实际应用中，这里应该实现JWT或Session认证
 */
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // 简化版：检查是否有Authorization头
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    // 如果没有认证头，允许继续（简化版）
    // 在实际应用中应该返回401错误
    return next();
  }
  
  // 这里可以添加JWT验证逻辑
  // 简化版：直接通过
  next();
};