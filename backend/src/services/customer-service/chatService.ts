/**
 * 在线客服服务
 */

import { db } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/errors';
import { Server as SocketIOServer } from 'socket.io';

interface MessageData {
  sessionId: number;
  senderType: 'user' | 'agent' | 'system';
  senderId: number;
  messageType: 'text' | 'image' | 'file' | 'voice' | 'video';
  content: string;
  fileUrl?: string;
}

export class ChatService {
  private static io: SocketIOServer;

  /**
   * 初始化WebSocket服务
   */
  static initWebSocket(io: SocketIOServer) {
    this.io = io;

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // 用户加入会话
      socket.on('join_session', async (data: { sessionId: number; userId: number }) => {
        socket.join(`session_${data.sessionId}`);
        console.log(`User ${data.userId} joined session ${data.sessionId}`);
      });

      // 发送消息
      socket.on('send_message', async (data: MessageData) => {
        try {
          const message = await this.sendMessage(data);
          
          // 广播消息到会话房间
          io.to(`session_${data.sessionId}`).emit('new_message', message);
        } catch (error: any) {
          socket.emit('error', { message: error.message });
        }
      });

      // 客服输入中状态
      socket.on('typing', (data: { sessionId: number; isTyping: boolean }) => {
        socket.to(`session_${data.sessionId}`).emit('agent_typing', data);
      });

      // 断开连接
      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  /**
   * 创建客服会话
   */
  static async createSession(userId: number, source: 'web' | 'miniapp' | 'app' = 'web') {
    // 检查是否有进行中的会话
    const checkSql = `
      SELECT id FROM customer_sessions
      WHERE user_id = ? AND status IN ('waiting', 'chatting')
      ORDER BY started_at DESC
      LIMIT 1
    `;
    const [rows] = await db.execute(checkSql, [userId]);

    if ((rows as any[]).length > 0) {
      return { sessionId: (rows as any[])[0].id };
    }

    // 创建新会话
    const insertSql = `
      INSERT INTO customer_sessions (user_id, source, status)
      VALUES (?, ?, 'waiting')
    `;
    const [result] = await db.execute(insertSql, [userId, source]);

    const sessionId = (result as any).insertId;

    // 分配客服
    await this.assignAgent(sessionId);

    return { sessionId };
  }

  /**
   * 分配客服
   */
  static async assignAgent(sessionId: number) {
    // 简单的轮询分配策略：找到当前会话最少的在线客服
    const sql = `
      SELECT u.id, COUNT(cs.id) as session_count
      FROM users u
      LEFT JOIN customer_sessions cs ON u.id = cs.agent_id AND cs.status = 'chatting'
      WHERE u.role = 'agent' AND u.status = 'active'
      GROUP BY u.id
      ORDER BY session_count ASC
      LIMIT 1
    `;
    const [rows] = await db.execute(sql);

    if ((rows as any[]).length === 0) {
      // 没有可用客服，保持等待状态
      return null;
    }

    const agentId = (rows as any[])[0].id;

    // 分配客服
    const updateSql = `
      UPDATE customer_sessions
      SET agent_id = ?, status = 'chatting'
      WHERE id = ?
    `;
    await db.execute(updateSql, [agentId, sessionId]);

    // 发送系统消息
    await this.sendMessage({
      sessionId,
      senderType: 'system',
      senderId: 0,
      messageType: 'text',
      content: '客服已接入，请问有什么可以帮您？'
    });

    // 通知客服
    if (this.io) {
      this.io.to(`agent_${agentId}`).emit('new_session', { sessionId });
    }

    return agentId;
  }

  /**
   * 发送消息
   */
  static async sendMessage(data: MessageData) {
    const { sessionId, senderType, senderId, messageType, content, fileUrl } = data;

    // 检查会话是否存在
    const checkSql = 'SELECT * FROM customer_sessions WHERE id = ?';
    const [rows] = await db.execute(checkSql, [sessionId]);

    if ((rows as any[]).length === 0) {
      throw new AppError('会话不存在', 404);
    }

    const session = (rows as any[])[0];

    if (session.status === 'closed') {
      throw new AppError('会话已关闭', 400);
    }

    // 插入消息
    const insertSql = `
      INSERT INTO chat_messages (
        session_id, sender_type, sender_id, message_type, content, file_url
      ) VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(insertSql, [
      sessionId, senderType, senderId, messageType, content, fileUrl || null
    ]);

    const messageId = (result as any).insertId;

    // 获取完整消息
    const messageSql = 'SELECT * FROM chat_messages WHERE id = ?';
    const [messageRows] = await db.execute(messageSql, [messageId]);

    return (messageRows as any[])[0];
  }

  /**
   * 获取会话消息历史
   */
  static async getSessionMessages(sessionId: number, page = 1, pageSize = 50) {
    const offset = (page - 1) * pageSize;

    const sql = `
      SELECT * FROM chat_messages
      WHERE session_id = ?
      ORDER BY created_at ASC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(sql, [sessionId, pageSize, offset]);

    return rows;
  }

  /**
   * 获取用户的会话列表
   */
  static async getUserSessions(userId: number) {
    const sql = `
      SELECT cs.*, u.username as agent_name
      FROM customer_sessions cs
      LEFT JOIN users u ON cs.agent_id = u.id
      WHERE cs.user_id = ?
      ORDER BY cs.started_at DESC
    `;
    const [rows] = await db.execute(sql, [userId]);
    return rows;
  }

  /**
   * 获取客服的会话列表
   */
  static async getAgentSessions(agentId: number, status?: string) {
    let sql = `
      SELECT cs.*, u.username as user_name, u.avatar as user_avatar
      FROM customer_sessions cs
      JOIN users u ON cs.user_id = u.id
      WHERE cs.agent_id = ?
    `;
    const params: any[] = [agentId];

    if (status) {
      sql += ' AND cs.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY cs.started_at DESC';

    const [rows] = await db.execute(sql, params);
    return rows;
  }

  /**
   * 结束会话
   */
  static async closeSession(sessionId: number, satisfaction?: {
    rating: number;
    comment?: string;
  }) {
    const updateSql = `
      UPDATE customer_sessions
      SET status = 'closed',
          ended_at = NOW(),
          satisfaction_rating = ?,
          satisfaction_comment = ?
      WHERE id = ?
    `;
    await db.execute(updateSql, [
      satisfaction?.rating || null,
      satisfaction?.comment || null,
      sessionId
    ]);

    // 发送系统消息
    await this.sendMessage({
      sessionId,
      senderType: 'system',
      senderId: 0,
      messageType: 'text',
      content: '会话已结束，感谢您的咨询！'
    });

    return { success: true };
  }

  /**
   * 转接客服
   */
  static async transferSession(sessionId: number, newAgentId: number) {
    const updateSql = `
      UPDATE customer_sessions
      SET agent_id = ?
      WHERE id = ?
    `;
    await db.execute(updateSql, [newAgentId, sessionId]);

    // 发送系统消息
    await this.sendMessage({
      sessionId,
      senderType: 'system',
      senderId: 0,
      messageType: 'text',
      content: '已为您转接其他客服'
    });

    // 通知新客服
    if (this.io) {
      this.io.to(`agent_${newAgentId}`).emit('new_session', { sessionId });
    }

    return { success: true };
  }

  /**
   * 获取客服统计
   */
  static async getAgentStats(agentId: number, startDate?: Date, endDate?: Date) {
    let sql = `
      SELECT
        COUNT(*) as total_sessions,
        AVG(TIMESTAMPDIFF(SECOND, started_at, ended_at)) as avg_duration,
        AVG(satisfaction_rating) as avg_satisfaction,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_sessions
      FROM customer_sessions
      WHERE agent_id = ?
    `;
    const params: any[] = [agentId];

    if (startDate) {
      sql += ' AND started_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND started_at <= ?';
      params.push(endDate);
    }

    const [rows] = await db.execute(sql, params);
    return (rows as any[])[0];
  }

  /**
   * 获取等待中的会话数量
   */
  static async getWaitingSessionCount() {
    const sql = `
      SELECT COUNT(*) as count FROM customer_sessions
      WHERE status = 'waiting'
    `;
    const [rows] = await db.execute(sql);
    return (rows as any[])[0].count;
  }

  /**
   * 标记消息已读
   */
  static async markMessagesAsRead(sessionId: number, userId: number) {
    const sql = `
      UPDATE chat_messages
      SET is_read = TRUE
      WHERE session_id = ? AND sender_id != ? AND is_read = FALSE
    `;
    await db.execute(sql, [sessionId, userId]);
    return { success: true };
  }
}
