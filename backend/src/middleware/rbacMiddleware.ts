import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { OperationalError } from './errorHandler';

const prisma = new PrismaClient();

/**
 * RBAC权限检查中间件
 * @param requiredPermission 所需的权限代码
 * @returns Express中间件函数
 */
export const rbacMiddleware = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 从请求中获取用户信息（实际应用中，用户信息应该通过认证中间件添加到请求对象中）
      const { employeeId } = req.user || {};

      if (!employeeId) {
        throw new OperationalError(401, '未认证的用户');
      }

      // 获取用户的角色
      const employeeRoles = await prisma.employeeRole.findMany({
        where: {
          employeeId,
        },
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      });

      if (!employeeRoles || employeeRoles.length === 0) {
        throw new OperationalError(403, '用户没有分配任何角色');
      }

      // 收集用户的所有权限
      const userPermissions = new Set<string>();
      employeeRoles.forEach(employeeRole => {
        employeeRole.role.rolePermissions.forEach(rolePermission => {
          userPermissions.add(rolePermission.permission.code);
        });
      });

      // 检查用户是否有所需的权限
      if (!userPermissions.has(requiredPermission)) {
        throw new OperationalError(403, '没有访问该资源的权限');
      }

      // 权限检查通过，继续执行下一个中间件
      next();
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('RBAC权限检查错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  };
};

/**
 * RBAC角色检查中间件
 * @param requiredRoles 所需的角色列表
 * @returns Express中间件函数
 */
export const roleMiddleware = (requiredRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 从请求中获取用户信息（实际应用中，用户信息应该通过认证中间件添加到请求对象中）
      const { employeeId } = req.user || {};

      if (!employeeId) {
        throw new OperationalError(401, '未认证的用户');
      }

      // 获取用户的角色
      const employeeRoles = await prisma.employeeRole.findMany({
        where: {
          employeeId,
        },
        include: {
          role: true,
        },
      });

      if (!employeeRoles || employeeRoles.length === 0) {
        throw new OperationalError(403, '用户没有分配任何角色');
      }

      // 收集用户的所有角色
      const userRoles = new Set<string>();
      employeeRoles.forEach(employeeRole => {
        userRoles.add(employeeRole.role.name);
      });

      // 检查用户是否有所需的角色之一
      const hasRequiredRole = requiredRoles.some(role => userRoles.has(role));
      if (!hasRequiredRole) {
        throw new OperationalError(403, '没有访问该资源的角色');
      }

      // 角色检查通过，继续执行下一个中间件
      next();
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('RBAC角色检查错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  };
};
