/**
 * 统一通知服务
 * 整合短信、邮件、站内信
 */

import smsService from './smsService';
import emailService from './emailService';
import { db } from '../../config/database';

interface SendNotificationOptions {
  userId: number;
  type: 'sms' | 'email' | 'system' | 'all';
  templateCode: string;
  templateParams?: Record<string, string>;
  title?: string;
  linkUrl?: string;
}

class NotificationService {
  /**
   * 发送通知（统一接口）
   */
  async sendNotification(options: SendNotificationOptions): Promise<{
    success: boolean;
    message: string;
    results?: {
      sms?: { success: boolean; message: string };
      email?: { success: boolean; message: string };
      system?: { success: boolean; message: string };
    };
  }> {
    const { userId, type, templateCode, templateParams, title, linkUrl } = options;

    // 获取用户信息
    const user = await this.getUserInfo(userId);
    if (!user) {
      return { success: false, message: '用户不存在' };
    }

    const results: any = {};

    try {
      // 发送短信
      if (type === 'sms' || type === 'all') {
        if (user.phone) {
          results.sms = await smsService.sendSms({
            phone: user.phone,
            templateCode,
            templateParams,
          });
        }
      }

      // 发送邮件
      if (type === 'email' || type === 'all') {
        if (user.email) {
          results.email = await emailService.sendEmail({
            to: user.email,
            subject: title || '通知',
            templateCode,
            templateParams,
          });
        }
      }

      // 发送站内信
      if (type === 'system' || type === 'all') {
        results.system = await this.sendSystemNotification({
          userId,
          title: title || '通知',
          templateCode,
          templateParams,
          linkUrl,
        });
      }

      return {
        success: true,
        message: '发送成功',
        results,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
        results,
      };
    }
  }

  /**
   * 发送站内信
   */
  async sendSystemNotification(data: {
    userId: number;
    title: string;
    templateCode?: string;
    templateParams?: Record<string, string>;
    content?: string;
    type?: string;
    linkUrl?: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      let content = data.content;
      
      // 如果使用模板，渲染模板内容
      if (data.templateCode && data.templateParams) {
        content = await this.renderTemplate(data.templateCode, data.templateParams);
      }

      await db.query(
        `INSERT INTO system_notifications (user_id, title, content, type, link_url)
         VALUES (?, ?, ?, ?, ?)`,
        [data.userId, data.title, content, data.type || 'system', data.linkUrl]
      );

      return { success: true, message: '发送成功' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 批量发送站内信
   */
  async sendBatchSystemNotification(
    userIds: number[],
    title: string,
    content: string,
    type?: string
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const userId of userIds) {
      const result = await this.sendSystemNotification({
        userId,
        title,
        content,
        type,
      });

      if (result.success) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }

  /**
   * 获取用户通知列表
   */
  async getUserNotifications(userId: number, filters: {
    isRead?: boolean;
    type?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: any[]; total: number; unreadCount: number }> {
    const { isRead, type, page = 1, pageSize = 20 } = filters;
    
    let whereClause = 'user_id = ?';
    const params: any[] = [userId];

    if (isRead !== undefined) {
      whereClause += ' AND is_read = ?';
      params.push(isRead);
    }

    if (type) {
      whereClause += ' AND type = ?';
      params.push(type);
    }

    const offset = (page - 1) * pageSize;

    const [list, countResult, unreadResult] = await Promise.all([
      db.query(
        `SELECT * FROM system_notifications WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      ),
      db.query(
        `SELECT COUNT(*) as total FROM system_notifications WHERE ${whereClause}`,
        params
      ),
      db.query(
        'SELECT COUNT(*) as unread FROM system_notifications WHERE user_id = ? AND is_read = FALSE',
        [userId]
      ),
    ]);

    return {
      list,
      total: countResult[0].total,
      unreadCount: unreadResult[0].unread,
    };
  }

  /**
   * 标记通知为已读
   */
  async markAsRead(notificationId: number, userId: number): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.query(
        'UPDATE system_notifications SET is_read = TRUE, read_at = NOW() WHERE id = ? AND user_id = ?',
        [notificationId, userId]
      );

      if (result.affectedRows === 0) {
        return { success: false, message: '通知不存在' };
      }

      return { success: true, message: '标记成功' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 标记所有通知为已读
   */
  async markAllAsRead(userId: number): Promise<{ success: boolean; message: string }> {
    try {
      await db.query(
        'UPDATE system_notifications SET is_read = TRUE, read_at = NOW() WHERE user_id = ? AND is_read = FALSE',
        [userId]
      );

      return { success: true, message: '标记成功' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 删除通知
   */
  async deleteNotification(notificationId: number, userId: number): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.query(
        'DELETE FROM system_notifications WHERE id = ? AND user_id = ?',
        [notificationId, userId]
      );

      if (result.affectedRows === 0) {
        return { success: false, message: '通知不存在' };
      }

      return { success: true, message: '删除成功' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  // ========== 私有方法 ==========

  /**
   * 获取用户信息
   */
  private async getUserInfo(userId: number): Promise<any> {
    const result = await db.query(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );
    return result[0];
  }

  /**
   * 渲染模板
   */
  private async renderTemplate(templateCode: string, params: Record<string, string>): Promise<string> {
    const template = await db.query(
      'SELECT content FROM notification_templates WHERE code = ?',
      [templateCode]
    );

    if (!template[0]) {
      return '通知内容';
    }

    let content = template[0].content;
    Object.keys(params).forEach(key => {
      content = content.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), params[key]);
    });

    return content;
  }
}

export default new NotificationService();
