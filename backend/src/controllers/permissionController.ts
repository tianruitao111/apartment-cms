import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { OperationalError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

/**
 * 权限管理控制器
 */
export const permissionController = {
  /**
   * 创建权限
   */
  createPermission: async (req: Request, res: Response) => {
    try {
      const { name, code, description } = req.body;

      // 验证参数
      if (!name || !code) {
        throw new OperationalError(400, '权限名称和代码不能为空');
      }

      // 检查权限名称是否已存在
      const existingPermissionByName = await prisma.permission.findUnique({
        where: { name },
      });

      if (existingPermissionByName) {
        throw new OperationalError(400, '权限名称已存在');
      }

      // 检查权限代码是否已存在
      const existingPermissionByCode = await prisma.permission.findUnique({
        where: { code },
      });

      if (existingPermissionByCode) {
        throw new OperationalError(400, '权限代码已存在');
      }

      // 创建权限
      const permission = await prisma.permission.create({
        data: {
          name,
          code,
          description,
        },
      });

      res.json({
        success: true,
        message: '权限创建成功',
        data: permission,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('创建权限错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 获取权限列表
   */
  getPermissions: async (req: Request, res: Response) => {
    try {
      const { page = 1, pageSize = 10 } = req.query;
      const skip = (Number(page) - 1) * Number(pageSize);

      // 获取权限列表
      const [permissions, total] = await Promise.all([
        prisma.permission.findMany({
          skip,
          take: Number(pageSize),
          orderBy: {
            createdAt: 'desc',
          },
        }),
        prisma.permission.count(),
      ]);

      res.json({
        success: true,
        data: {
          list: permissions,
          total,
          page: Number(page),
          pageSize: Number(pageSize),
        },
      });
    } catch (error) {
      console.error('获取权限列表错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 获取权限详情
   */
  getPermissionById: async (req: Request, res: Response) => {
    try {
      const { permissionId } = req.params;

      // 获取权限详情
      const permission = await prisma.permission.findUnique({
        where: {
          id: permissionId,
        },
        include: {
          rolePermissions: {
            include: {
              role: true,
            },
          },
        },
      });

      if (!permission) {
        throw new OperationalError(404, '权限不存在');
      }

      res.json({
        success: true,
        data: permission,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('获取权限详情错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 更新权限
   */
  updatePermission: async (req: Request, res: Response) => {
    try {
      const { permissionId } = req.params;
      const { name, code, description } = req.body;

      // 验证参数
      if (!name || !code) {
        throw new OperationalError(400, '权限名称和代码不能为空');
      }

      // 检查权限是否存在
      const existingPermission = await prisma.permission.findUnique({
        where: {
          id: permissionId,
        },
      });

      if (!existingPermission) {
        throw new OperationalError(404, '权限不存在');
      }

      // 检查权限名称是否已被其他权限使用
      const permissionWithSameName = await prisma.permission.findUnique({
        where: {
          name,
        },
      });

      if (permissionWithSameName && permissionWithSameName.id !== permissionId) {
        throw new OperationalError(400, '权限名称已存在');
      }

      // 检查权限代码是否已被其他权限使用
      const permissionWithSameCode = await prisma.permission.findUnique({
        where: {
          code,
        },
      });

      if (permissionWithSameCode && permissionWithSameCode.id !== permissionId) {
        throw new OperationalError(400, '权限代码已存在');
      }

      // 更新权限
      const updatedPermission = await prisma.permission.update({
        where: {
          id: permissionId,
        },
        data: {
          name,
          code,
          description,
        },
      });

      res.json({
        success: true,
        message: '权限更新成功',
        data: updatedPermission,
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('更新权限错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },

  /**
   * 删除权限
   */
  deletePermission: async (req: Request, res: Response) => {
    try {
      const { permissionId } = req.params;

      // 检查权限是否存在
      const existingPermission = await prisma.permission.findUnique({
        where: {
          id: permissionId,
        },
      });

      if (!existingPermission) {
        throw new OperationalError(404, '权限不存在');
      }

      // 删除权限（级联删除会自动删除相关的RolePermission记录）
      await prisma.permission.delete({
        where: {
          id: permissionId,
        },
      });

      res.json({
        success: true,
        message: '权限删除成功',
      });
    } catch (error) {
      if (error instanceof OperationalError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error('删除权限错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
      });
    }
  },
};
