import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { OperationalError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

/**
 * RBAC关联管理控制器
 */
export const rbacController = {
  /**
   * 给用户分配角色
   */
  assignRoleToUser: async (req: Request, res: Response) => {
    try {
      const { employeeId, roleId } = req.body;

      // 验证参数
      if (!employeeId || !roleId) {
        throw new OperationalError(400, '员工ID和角色ID不能为空');
      }

      // 检查员工是否存在
      const employee = await prisma.employee.findUnique({
        where: { id: employeeId },
      });

      if (!employee) {
        throw new OperationalError(404, '员工不存在');
      }

      // 检查角色是否存在
      const role = await prisma.role.findUnique({
        where: { id: roleId },
      });

      if (!role) {
        throw new OperationalError(404, '角色不存在');
      }

      // 检查员工是否已经拥有该角色
      const existingEmployeeRole = await prisma.employeeRole.findUnique({
        where: {
          employeeId_roleId: {
            employeeId,
            roleId,
          },
        },
      });

      if (existingEmployeeRole) {
        throw new OperationalError(400, '员工已经拥有该角色');
      }

      // 给员工分配角色
      const employeeRole = await prisma.employeeRole.create({
        data: {
          employeeId,
          roleId,
        },
      });

      res.json({
        success: true,
        message: '角色分配成功',
        data: employeeRole,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('分配角色错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 从用户移除角色
   */
  removeRoleFromUser: async (req: Request, res: Response) => {
    try {
      const { employeeId, roleId } = req.params;

      // 验证参数
      if (!employeeId || !roleId) {
        throw new OperationalError(400, '员工ID和角色ID不能为空');
      }

      // 检查员工角色关联是否存在
      const existingEmployeeRole = await prisma.employeeRole.findUnique({
        where: {
          employeeId_roleId: {
            employeeId,
            roleId,
          },
        },
      });

      if (!existingEmployeeRole) {
        throw new OperationalError(404, '员工角色关联不存在');
      }

      // 从员工移除角色
      await prisma.employeeRole.delete({
        where: {
          id: existingEmployeeRole.id,
        },
      });

      res.json({
        success: true,
        message: '角色移除成功',
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('移除角色错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 获取用户的角色列表
   */
  getUserRoles: async (req: Request, res: Response) => {
    try {
      const { employeeId } = req.params;

      // 验证参数
      if (!employeeId) {
        throw new OperationalError(400, '员工ID不能为空');
      }

      // 检查员工是否存在
      const employee = await prisma.employee.findUnique({
        where: { id: employeeId },
      });

      if (!employee) {
        throw new OperationalError(404, '员工不存在');
      }

      // 获取用户的角色列表
      const employeeRoles = await prisma.employeeRole.findMany({
        where: { employeeId },
        include: {
          role: true,
        },
      });

      // 提取角色信息
      const roles = employeeRoles.map(employeeRole => employeeRole.role);

      res.json({
        success: true,
        data: roles,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('获取用户角色列表错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 给角色分配权限
   */
  assignPermissionToRole: async (req: Request, res: Response) => {
    try {
      const { roleId, permissionId } = req.body;

      // 验证参数
      if (!roleId || !permissionId) {
        throw new OperationalError(400, '角色ID和权限ID不能为空');
      }

      // 检查角色是否存在
      const role = await prisma.role.findUnique({
        where: { id: roleId },
      });

      if (!role) {
        throw new OperationalError(404, '角色不存在');
      }

      // 检查权限是否存在
      const permission = await prisma.permission.findUnique({
        where: { id: permissionId },
      });

      if (!permission) {
        throw new OperationalError(404, '权限不存在');
      }

      // 检查角色是否已经拥有该权限
      const existingRolePermission = await prisma.rolePermission.findUnique({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
      });

      if (existingRolePermission) {
        throw new OperationalError(400, '角色已经拥有该权限');
      }

      // 给角色分配权限
      const rolePermission = await prisma.rolePermission.create({
        data: {
          roleId,
          permissionId,
        },
      });

      res.json({
        success: true,
        message: '权限分配成功',
        data: rolePermission,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('分配权限错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 从角色移除权限
   */
  removePermissionFromRole: async (req: Request, res: Response) => {
    try {
      const { roleId, permissionId } = req.params;

      // 验证参数
      if (!roleId || !permissionId) {
        throw new OperationalError(400, '角色ID和权限ID不能为空');
      }

      // 检查角色权限关联是否存在
      const existingRolePermission = await prisma.rolePermission.findUnique({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
      });

      if (!existingRolePermission) {
        throw new OperationalError(404, '角色权限关联不存在');
      }

      // 从角色移除权限
      await prisma.rolePermission.delete({
        where: {
          id: existingRolePermission.id,
        },
      });

      res.json({
        success: true,
        message: '权限移除成功',
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('移除权限错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 获取角色的权限列表
   */
  getRolePermissions: async (req: Request, res: Response) => {
    try {
      const { roleId } = req.params;

      // 验证参数
      if (!roleId) {
        throw new OperationalError(400, '角色ID不能为空');
      }

      // 检查角色是否存在
      const role = await prisma.role.findUnique({
        where: { id: roleId },
      });

      if (!role) {
        throw new OperationalError(404, '角色不存在');
      }

      // 获取角色的权限列表
      const rolePermissions = await prisma.rolePermission.findMany({
        where: { roleId },
        include: {
          permission: true,
        },
      });

      // 提取权限信息
      const permissions = rolePermissions.map(rolePermission => rolePermission.permission);

      res.json({
        success: true,
        data: permissions,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('获取角色权限列表错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },
};
