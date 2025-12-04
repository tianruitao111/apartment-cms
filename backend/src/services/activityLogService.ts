import { PrismaClient, ActivityLog } from '@prisma/client';
import { logger } from '@/utils/logger';

/**
 * 活动日志服务
 * 用于记录用户的敏感操作
 */
export class ActivityLogService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * 记录活动日志
   * @param data 日志数据
   * @returns 创建的日志记录
   */
  async logActivity(data: {
    employeeId: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<ActivityLog | null> {
    try {
      const log = await this.prisma.activityLog.create({
        data: {
          employeeId: data.employeeId,
          action: data.action,
          resource: data.resource,
          resourceId: data.resourceId,
          details: data.details,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          timestamp: new Date()
        }
      });

      logger.info(`✅ 活动日志已记录: ${data.action} ${data.resource} ${data.resourceId || ''}`);
      return log;
    } catch (error) {
      logger.error(`❌ 记录活动日志失败: ${error}`);
      return null;
    }
  }

  /**
   * 获取用户的活动日志
   * @param employeeId 用户ID
   * @param options 查询选项
   * @returns 活动日志列表
   */
  async getEmployeeLogs(employeeId: string, options?: {
    limit?: number;
    offset?: number;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ActivityLog[]> {
    try {
      const where: any = {
        employeeId
      };

      if (options?.action) {
        where.action = options.action;
      }

      if (options?.resource) {
        where.resource = options.resource;
      }

      if (options?.startDate) {
        where.timestamp = {
          ...where.timestamp,
          gte: options.startDate
        };
      }

      if (options?.endDate) {
        where.timestamp = {
          ...where.timestamp,
          lte: options.endDate
        };
      }

      return await this.prisma.activityLog.findMany({
        where,
        orderBy: {
          timestamp: 'desc'
        },
        take: options?.limit || 50,
        skip: options?.offset || 0
      });
    } catch (error) {
      logger.error(`❌ 获取用户活动日志失败: ${error}`);
      return [];
    }
  }

  /**
   * 获取资源的活动日志
   * @param resource 资源类型
   * @param resourceId 资源ID
   * @param options 查询选项
   * @returns 活动日志列表
   */
  async getResourceLogs(resource: string, resourceId: string, options?: {
    limit?: number;
    offset?: number;
    action?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ActivityLog[]> {
    try {
      const where: any = {
        resource,
        resourceId
      };

      if (options?.action) {
        where.action = options.action;
      }

      if (options?.startDate) {
        where.timestamp = {
          ...where.timestamp,
          gte: options.startDate
        };
      }

      if (options?.endDate) {
        where.timestamp = {
          ...where.timestamp,
          lte: options.endDate
        };
      }

      return await this.prisma.activityLog.findMany({
        where,
        orderBy: {
          timestamp: 'desc'
        },
        take: options?.limit || 50,
        skip: options?.offset || 0
      });
    } catch (error) {
      logger.error(`❌ 获取资源活动日志失败: ${error}`);
      return [];
    }
  }

  /**
   * 获取系统活动日志
   * @param options 查询选项
   * @returns 活动日志列表
   */
  async getSystemLogs(options?: {
    limit?: number;
    offset?: number;
    action?: string;
    resource?: string;
    employeeId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ActivityLog[]> {
    try {
      const where: any = {};

      if (options?.action) {
        where.action = options.action;
      }

      if (options?.resource) {
        where.resource = options.resource;
      }

      if (options?.employeeId) {
        where.employeeId = options.employeeId;
      }

      if (options?.startDate) {
        where.timestamp = {
          ...where.timestamp,
          gte: options.startDate
        };
      }

      if (options?.endDate) {
        where.timestamp = {
          ...where.timestamp,
          lte: options.endDate
        };
      }

      return await this.prisma.activityLog.findMany({
        where,
        orderBy: {
          timestamp: 'desc'
        },
        take: options?.limit || 50,
        skip: options?.offset || 0,
        include: {
          employee: {
            select: {
              id: true,
              name: true,
              role: true
            }
          }
        }
      });
    } catch (error) {
      logger.error(`❌ 获取系统活动日志失败: ${error}`);
      return [];
    }
  }

  /**
   * 删除旧的活动日志
   * @param days 保留天数
   * @returns 删除的日志数量
   */
  async cleanupOldLogs(days: number = 90): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const result = await this.prisma.activityLog.deleteMany({
        where: {
          timestamp: {
            lte: cutoffDate
          }
        }
      });

      logger.info(`✅ 已清理 ${result.count} 条旧活动日志`);
      return result.count;
    } catch (error) {
      logger.error(`❌ 清理旧活动日志失败: ${error}`);
      return 0;
    }
  }
}

// 导出单例实例
export const activityLogService = new ActivityLogService();
