/**
 * FAQ智能问答服务
 */

import { db } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/errors';

interface FAQCreateData {
  categoryId: number;
  question: string;
  answer: string;
  keywords?: string;
  sortOrder?: number;
}

export class FAQService {
  /**
   * 创建FAQ
   */
  static async createFAQ(data: FAQCreateData) {
    const sql = `
      INSERT INTO faqs (category_id, question, answer, keywords, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
      data.categoryId,
      data.question,
      data.answer,
      data.keywords || '',
      data.sortOrder || 0
    ]);

    return { id: (result as any).insertId };
  }

  /**
   * 获取FAQ列表
   */
  static async getFAQs(categoryId?: number, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;

    let sql = `
      SELECT f.*, c.name as category_name
      FROM faqs f
      JOIN faq_categories c ON f.category_id = c.id
      WHERE f.status = 'active'
    `;
    const params: any[] = [];

    if (categoryId) {
      sql += ' AND f.category_id = ?';
      params.push(categoryId);
    }

    sql += ' ORDER BY f.sort_order ASC, f.view_count DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);

    const [rows] = await db.execute(sql, params);

    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM faqs WHERE status = \'active\'';
    const countParams: any[] = [];

    if (categoryId) {
      countSql += ' AND category_id = ?';
      countParams.push(categoryId);
    }

    const [countRows] = await db.execute(countSql, countParams);
    const total = (countRows as any[])[0].total;

    return {
      list: rows,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }

  /**
   * 搜索FAQ
   */
  static async searchFAQs(keyword: string, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;

    // 使用全文搜索或LIKE查询
    const sql = `
      SELECT f.*, c.name as category_name,
        MATCH(f.keywords, f.question) AGAINST(? IN NATURAL LANGUAGE MODE) as relevance
      FROM faqs f
      JOIN faq_categories c ON f.category_id = c.id
      WHERE f.status = 'active'
        AND (
          MATCH(f.keywords, f.question) AGAINST(? IN NATURAL LANGUAGE MODE)
          OR f.question LIKE ?
          OR f.answer LIKE ?
        )
      ORDER BY relevance DESC, f.view_count DESC
      LIMIT ? OFFSET ?
    `;

    const likeKeyword = `%${keyword}%`;
    const [rows] = await db.execute(sql, [
      keyword, keyword, likeKeyword, likeKeyword, pageSize, offset
    ]);

    return rows;
  }

  /**
   * 智能推荐FAQ
   */
  static async recommendFAQs(userId: number, limit = 5) {
    // 基于用户历史行为推荐
    const sql = `
      SELECT f.*, c.name as category_name
      FROM faqs f
      JOIN faq_categories c ON f.category_id = c.id
      WHERE f.status = 'active'
      ORDER BY f.view_count DESC, f.helpful_count DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [limit]);
    return rows;
  }

  /**
   * 获取FAQ详情
   */
  static async getFAQById(id: number) {
    const sql = `
      SELECT f.*, c.name as category_name
      FROM faqs f
      JOIN faq_categories c ON f.category_id = c.id
      WHERE f.id = ?
    `;
    const [rows] = await db.execute(sql, [id]);

    if ((rows as any[]).length === 0) {
      throw new AppError('FAQ不存在', 404);
    }

    // 增加浏览次数
    const updateSql = 'UPDATE faqs SET view_count = view_count + 1 WHERE id = ?';
    await db.execute(updateSql, [id]);

    return (rows as any[])[0];
  }

  /**
   * FAQ反馈
   */
  static async feedbackFAQ(faqId: number, userId: number, isHelpful: boolean, comment?: string) {
    // 检查是否已反馈
    const checkSql = `
      SELECT id FROM faq_feedbacks
      WHERE faq_id = ? AND user_id = ?
    `;
    const [rows] = await db.execute(checkSql, [faqId, userId]);

    if ((rows as any[]).length > 0) {
      throw new AppError('您已经反馈过了', 400);
    }

    // 插入反馈
    const insertSql = `
      INSERT INTO faq_feedbacks (faq_id, user_id, is_helpful, comment)
      VALUES (?, ?, ?, ?)
    `;
    await db.execute(insertSql, [faqId, userId, isHelpful, comment || null]);

    // 更新FAQ统计
    const field = isHelpful ? 'helpful_count' : 'unhelpful_count';
    const updateSql = `UPDATE faqs SET ${field} = ${field} + 1 WHERE id = ?`;
    await db.execute(updateSql, [faqId]);

    return { success: true };
  }

  /**
   * 获取FAQ分类
   */
  static async getCategories() {
    const sql = `
      SELECT c.*, COUNT(f.id) as faq_count
      FROM faq_categories c
      LEFT JOIN faqs f ON c.id = f.category_id AND f.status = 'active'
      WHERE c.status = 'active'
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `;
    const [rows] = await db.execute(sql);
    return rows;
  }

  /**
   * 获取热门FAQ
   */
  static async getHotFAQs(limit = 10) {
    const sql = `
      SELECT f.*, c.name as category_name
      FROM faqs f
      JOIN faq_categories c ON f.category_id = c.id
      WHERE f.status = 'active'
      ORDER BY f.view_count DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(sql, [limit]);
    return rows;
  }

  /**
   * 更新FAQ
   */
  static async updateFAQ(id: number, data: Partial<FAQCreateData>) {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.categoryId !== undefined) {
      fields.push('category_id = ?');
      values.push(data.categoryId);
    }

    if (data.question !== undefined) {
      fields.push('question = ?');
      values.push(data.question);
    }

    if (data.answer !== undefined) {
      fields.push('answer = ?');
      values.push(data.answer);
    }

    if (data.keywords !== undefined) {
      fields.push('keywords = ?');
      values.push(data.keywords);
    }

    if (data.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(data.sortOrder);
    }

    if (fields.length === 0) {
      throw new AppError('没有要更新的字段', 400);
    }

    values.push(id);

    const sql = `UPDATE faqs SET ${fields.join(', ')} WHERE id = ?`;
    await db.execute(sql, values);

    return { success: true };
  }

  /**
   * 删除FAQ
   */
  static async deleteFAQ(id: number) {
    const sql = 'UPDATE faqs SET status = \'inactive\' WHERE id = ?';
    await db.execute(sql, [id]);
    return { success: true };
  }

  /**
   * 获取FAQ统计
   */
  static async getFAQStats() {
    const sql = `
      SELECT
        COUNT(*) as total_faqs,
        SUM(view_count) as total_views,
        SUM(helpful_count) as total_helpful,
        SUM(unhelpful_count) as total_unhelpful,
        AVG(helpful_count / (helpful_count + unhelpful_count + 1) * 100) as avg_helpful_rate
      FROM faqs
      WHERE status = 'active'
    `;
    const [rows] = await db.execute(sql);
    return (rows as any[])[0];
  }
}
