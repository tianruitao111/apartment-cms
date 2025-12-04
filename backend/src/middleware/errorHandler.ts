/**
 * 自定义操作错误类
 */
export class OperationalError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: any;

  constructor(statusCode: number, message: string, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;
    
    // 保持正确的原型链
    Object.setPrototypeOf(this, OperationalError.prototype);
    
    // 捕获堆栈跟踪
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 全局错误处理中间件
 */
export const errorHandler = (error: Error, _req: any, res: any, _next: any) => {
  if (error instanceof OperationalError) {
    // 操作错误 - 已知错误
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      error: error.message,
      ...(error.details && { details: error.details }),
      ...(process.env.NODE_ENV === 'development' && {
        stack: error.stack
      })
    });
  } else {
    // 编程错误或未知错误
    console.error('💥 未处理的错误:', error);
    
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      ...(process.env.NODE_ENV === 'development' && {
        error: error.message,
        stack: error.stack
      })
    });
  }
};

/**
 * 异步错误处理包装器
 */
export const asyncHandler = (fn: Function) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};