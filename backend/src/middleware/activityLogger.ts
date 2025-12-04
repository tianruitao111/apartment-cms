import { Request, Response, NextFunction } from 'express';
import { activityLogService } from '@/services/activityLogService';
import { logger } from '@/utils/logger';

/**
 * 活动日志中间件
 * 用于自动记录用户的敏感操作
 */
export const activityLogger = (options?: {
  excludePaths?: string[]; // 排除的路径，支持正则表达式
  excludeMethods?: string[]; // 排除的HTTP方法
  sensitiveActions?: string[]; // 需要记录的敏感操作
}) => {
  const {
    excludePaths = ['/auth/login', '/auth/refresh', '/health', '/swagger*', '/api-docs*'],
    excludeMethods = ['OPTIONS', 'HEAD'],
    sensitiveActions = ['POST', 'PUT', 'DELETE', 'PATCH']
  } = options || {};

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // 检查是否需要排除当前请求
    const isExcludedMethod = excludeMethods.includes(req.method);
    if (isExcludedMethod) {
      return next();
    }

    // 检查路径是否需要排除
    const isExcludedPath = excludePaths.some(pattern => {
      const regex = new RegExp(pattern);
      return regex.test(req.path);
    });
    if (isExcludedPath) {
      return next();
    }

    // 记录请求开始时间
    const startTime = Date.now();

    // 保存原始的res.json方法
    const originalJson = res.json.bind(res);

    // 重写res.json方法，在发送响应后记录日志
    res.json = (body: any) => {
      // 调用原始的res.json方法
      const result = originalJson(body);

      // 只有成功响应才记录日志
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // 检查是否是敏感操作
        const isSensitiveAction = sensitiveActions.includes(req.method);
        
        // 如果是敏感操作，或者是GET请求且返回了敏感资源，就记录日志
        if (isSensitiveAction || (req.method === 'GET' && isSensitiveResource(req.path))) {
          recordActivityLog(req, res, body, startTime);
        }
      }

      return result;
    };

    next();
  };
};

/**
 * 检查是否是敏感资源
 * @param path 请求路径
 * @returns 是否是敏感资源
 */
const isSensitiveResource = (path: string): boolean => {
  // 定义需要记录的敏感资源路径
  const sensitivePaths = [
    '/admin',
    '/users',
    '/settings',
    '/finance',
    '/reports'
  ];

  return sensitivePaths.some(sensitivePath => path.includes(sensitivePath));
};

/**
 * 记录活动日志
 * @param req 请求对象
 * @param res 响应对象
 * @param body 响应体
 * @param startTime 请求开始时间
 */
const recordActivityLog = async (
  req: Request,
  res: Response,
  body: any,
  startTime: number
): Promise<void> => {
  try {
    // 检查用户是否已认证
    if (!req.user) {
      return;
    }

    // 解析资源类型和ID
    const { resource, resourceId } = parseResourceFromPath(req.path);

    // 生成操作描述
    const action = getActionFromMethod(req.method);

    // 生成详情
    const details = generateDetails(req, res, body, startTime);

    // 记录日志
    await activityLogService.logActivity({
      employeeId: req.user.userId || req.user.id,
      action,
      resource,
      resourceId,
      details: JSON.stringify(details),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'] || ''
    });
  } catch (error) {
    logger.error(`❌ 记录活动日志失败: ${error}`);
  }
};

/**
 * 从请求路径中解析资源类型和ID
 * @param path 请求路径
 * @returns 资源类型和ID
 */
const parseResourceFromPath = (path: string): { resource: string; resourceId?: string } => {
  // 移除查询参数
  const cleanPath = path.split('?')[0];
  
  // 分割路径
  const parts = cleanPath.split('/').filter(part => part);
  
  // 提取资源类型（通常是路径的倒数第二个部分）
  let resource = parts[parts.length - 2] || 'unknown';
  
  // 提取资源ID（通常是路径的最后一个部分）
  let resourceId: string | undefined = parts[parts.length - 1];
  
  // 检查资源ID是否是数字或UUID格式
  const isId = /^\d+$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resourceId);
  
  // 如果资源ID不是有效的ID格式，可能是资源类型
  if (!isId) {
    resource = resourceId;
    resourceId = undefined;
  }
  
  // 特殊处理一些路径
  if (resource === 'api' || resource === 'v1') {
    resource = parts[parts.length - 1] || 'unknown';
    resourceId = undefined;
  }
  
  return { resource, resourceId };
};

/**
 * 从HTTP方法中获取操作类型
 * @param method HTTP方法
 * @returns 操作类型
 */
const getActionFromMethod = (method: string): string => {
  switch (method) {
    case 'GET':
      return 'read';
    case 'POST':
      return 'create';
    case 'PUT':
      return 'update';
    case 'DELETE':
      return 'delete';
    case 'PATCH':
      return 'update';
    default:
      return 'unknown';
  }
};

/**
 * 生成日志详情
 * @param req 请求对象
 * @param res 响应对象
 * @param body 响应体
 * @param startTime 请求开始时间
 * @returns 日志详情
 */
const generateDetails = (
  req: Request,
  res: Response,
  body: any,
  startTime: number
): {
  method: string;
  path: string;
  query: any;
  body: any;
  statusCode: number;
  duration: number;
  responseSize: number;
} => {
  // 计算请求耗时
  const duration = Date.now() - startTime;
  
  // 计算响应大小
  const responseSize = Buffer.byteLength(JSON.stringify(body), 'utf8');
  
  // 过滤敏感数据
  const filteredBody = filterSensitiveData(req.path, req.body);
  
  return {
    method: req.method,
    path: req.path,
    query: req.query,
    body: filteredBody,
    statusCode: res.statusCode,
    duration,
    responseSize
  };
};

/**
 * 过滤敏感数据
 * @param path 请求路径
 * @param body 请求体
 * @returns 过滤后的请求体
 */
const filterSensitiveData = (path: string, body: any): any => {
  // 定义敏感字段
  const sensitiveFields = ['password', 'token', 'refreshToken', 'secret', 'apiKey', 'accessKey', 'secretKey'];
  
  // 如果是登录或认证相关的路径，过滤所有敏感字段
  if (path.includes('/auth') || path.includes('/login') || path.includes('/refresh')) {
    return { ...body, password: '[FILTERED]', token: '[FILTERED]', refreshToken: '[FILTERED]' };
  }
  
  // 否则，只过滤特定的敏感字段
  const filteredBody = { ...body };
  
  // 递归过滤敏感字段
  const filterObject = (obj: any): any => {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }
    
    if (Array.isArray(obj)) {
      return obj.map(item => filterObject(item));
    }
    
    const result: any = {};
    for (const key in obj) {
      if (sensitiveFields.includes(key.toLowerCase())) {
        result[key] = '[FILTERED]';
      } else {
        result[key] = filterObject(obj[key]);
      }
    }
    
    return result;
  };
  
  return filterObject(filteredBody);
};
