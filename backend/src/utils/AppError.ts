/**
 * 自定义应用错误类
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public errorCode?: string;
  public data?: any;

  constructor(
    message: string,
    statusCode: number,
    isOperational = true,
    errorCode?: string,
    data?: any
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.errorCode = errorCode;
    this.data = data;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 创建错误实例的辅助函数
 */
export const createError = (
  message: string,
  statusCode: number,
  isOperational = true,
  errorCode?: string,
  data?: any
): AppError => {
  return new AppError(message, statusCode, isOperational, errorCode, data);
};

/**
 * 验证错误
 */
export class ValidationError extends AppError {
  constructor(message: string, data?: any) {
    super(message, 400, true, 'VALIDATION_ERROR', data);
  }
}

/**
 * 授权错误
 */
export class AuthorizationError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, true, 'AUTHORIZATION_ERROR');
  }
}

/**
 * 禁止访问错误
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, true, 'FORBIDDEN_ERROR');
  }
}

/**
 * 资源不存在错误
 */
export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, true, 'NOT_FOUND_ERROR');
  }
}

/**
 * 服务错误
 */
export class ServiceError extends AppError {
  constructor(message: string, errorCode?: string, data?: any) {
    super(message, 500, false, errorCode || 'SERVICE_ERROR', data);
  }
}

export default AppError;
