import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { OperationalError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

/**
 * 角色管理控制器
 */
export const roleController = {
  /**
   * 创建角色
   */
  createRole: async (req: Request, res: Response) => {
    try {
      const { name, description } = req.body;

      // 验证参数
      if (!name) {
        throw new OperationalError(400, '角色名称不能为空');
      }

      // 检查角色名称是否已存在
      const existingRole = await prisma.roles.findUnique({
        where: { name },
      });

      if (existingRole) {
        throw new OperationalError(400, '角色名称已存在');
      }

      // 创建角色
      const role = await prisma.roles.create({
        data: {
          name,
          description,
        },
      });

      res.json({
        success: true,
        message: '角色创建成功',
        data: role,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('创建角色错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 获取角色列表
   */
  getRoles: async (req: Request, res: Response) => {
    try {
      const { page = 1, pageSize = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(pageSize);

      // 获取角色列表
      const [roles, total] = await Promise.all([
        prisma.roles.findMany({
          skip,
          take: Number(pageSize),
          orderBy: {
            createdAt: 'desc',
          },
        }),
        prisma.roles.count(),
      ]);

      res.json({
        success: true,
        data: {
          list: roles,
          total,
          page: Number(page),
          pageSize: Number(pageSize),
        },
      });
    } catch (error) {
      console.error('获取角色列表错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 获取角色详情
   */
  getRoleById: async (req: Request, res: Response) => {
    try {
      const { roleId } = req.params;

      // 获取角色详情
      const role = await prisma.roles.findUnique({
        where: {
          id: roleId,
        },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      });

      if (!role) {
        throw new OperationalError(404, '角色不存在');
      }

      res.json({
        success: true,
        data: role,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('获取角色详情错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 更新角色
   */
  updateRole: async (req: Request, res: Response) => {
    try {
      const { roleId } = req.params;
      const { name, description } = req.body;

      // 验证参数
      if (!name) {
        throw new OperationalError(400, '角色名称不能为空');
      }

      // 检查角色是否存在
      const existingRole = await prisma.roles.findUnique({
        where: {
          id: roleId,
        },
      });

      if (!existingRole) {
        throw new OperationalError(404, '角色不存在');
      }

      // 检查角色名称是否已被其他角色使用
      const roleWithSameName = await prisma.roles.findUnique({
        where: {
          name,
        },
      });

      if (roleWithSameName && roleWithSameName.id !== roleId) {
        throw new OperationalError(400, '角色名称已存在');
      }

      // 更新角色
      const updatedRole = await prisma.roles.update({
        where: {
          id: roleId,
        },
        data: {
          name,
          description,
        },
      });

      res.json({
        success: true,
        message: '角色更新成功',
        data: updatedRole,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('更新角色错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 删除角色
   */
  deleteRole: async (req: Request, res: Response) => {
    try {
      const { roleId } = req.params;

      // 检查角色是否存在
      const existingRole = await prisma.roles.findUnique({
        where: {
          id: roleId,
        },
      });

      if (!existingRole) {
        throw new OperationalError(404, '角色不存在');
      }

      // 删除角色（级联删除会自动删除相关的EmployeeRole和RolePermission记录）
      await prisma.roles.delete({
        where: {
          id: roleId,
        },
      });

      res.json({
        success: true,
        message: '角色删除成功',
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('删除角色错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  }
};