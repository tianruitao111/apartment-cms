import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { OperationalError } from './errorHandler';

/**
 * Zod验证中间件
 * @param schema Zod验证模式
 * @param source 验证源，默认为body
 */
export const validate = (schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // 验证请求数据
      const validatedData = schema.parse(req[source]);
      
      // 将验证后的数据赋值回请求对象
      req[source] = validatedData;
      
      next();
    } catch (error: any) {
      // 处理Zod验证错误
      if (error.errors) {
        const errorMessages = error.errors.map((err: any) => {
          return {
            field: err.path.join('.'),
            message: err.message
          };
        });
        
        throw new OperationalError(400, '请求参数验证失败', errorMessages);
      } else {
        throw new OperationalError(400, '请求参数验证失败');
      }
    }
  };
};

/**
 * 可选验证中间件
 * @param schema Zod验证模式
 * @param source 验证源，默认为body
 */
export const validateOptional = (schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req[source] && Object.keys(req[source]).length > 0) {
        const validatedData = schema.parse(req[source]);
        req[source] = validatedData;
      }
      next();
    } catch (error: any) {
      if (error.errors) {
        const errorMessages = error.errors.map((err: any) => {
          return {
            field: err.path.join('.'),
            message: err.message
          };
        });
        
        throw new OperationalError(400, '请求参数验证失败', errorMessages);
      } else {
        throw new OperationalError(400, '请求参数验证失败');
      }
    }
  };
};
