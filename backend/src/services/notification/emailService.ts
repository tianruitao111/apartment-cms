/**
 * 邮件服务
 * 使用 Nodemailer 发送邮件
 */

import * as nodemailer from 'nodemailer';
import { query } from '../../config/database';

// 创建邮件传输器
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.qq.com',
  port: parseInt(process.env.SMTP_PORT || '465'),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface SendEmailOptions {
  to: string | string[];
  cc?: string | string[];
  subject: string;
  text?: string;
  html?: string;
  templateCode?: string;
  templateParams?: Record<string, string>;
  attachments?: Array<{
    filename: string;
    path?: string;
    content?: string;
  }>;
}

interface EmailLog {
  id: number;
  to_email: string;
  subject: string;
  status: string;
  error_message?: string;
  sent_at?: Date;
}

class EmailService {
  /**
   * 发送邮件（统一接口）
   */
  async sendEmail(options: SendEmailOptions): Promise<{ success: boolean; message: string; logId?: number }> {
    const { to, cc, subject, text, html, templateCode, templateParams, attachments } = options;

    // 如果使用模板，获取模板内容
    let emailContent = html || text;
    if (templateCode && templateParams) {
      emailContent = await this.renderTemplate(templateCode, templateParams);
    }

    // 创建发送记录
    const logId = await this.createEmailLog({
      to: Array.isArray(to) ? to.join(',') : to,
      cc: cc ? (Array.isArray(cc) ? cc.join(',') : cc) : undefined,
      subject,
      content: text || '',
      html_content: emailContent,
      template_code: templateCode,
      template_params: templateParams,
      attachments,
    });

    try {
      const info = await transporter.sendMail({
        from: `"公寓管家" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: Array.isArray(to) ? to.join(',') : to,
        cc: cc ? (Array.isArray(cc) ? cc.join(',') : cc) : undefined,
        subject,
        text,
        html: emailContent,
        attachments,
      });

      // 更新发送记录
      await this.updateEmailLog(logId, {
        status: 'success',
        sent_at: new Date(),
      });

      return { success: true, message: '发送成功', logId };
    } catch (error: any) {
      // 更新失败记录
      await this.updateEmailLog(logId, {
        status: 'failed',
        error_message: error.message,
      });

      // 如果失败且重试次数小于3次，加入重试队列
      const retryCount = await this.getRetryCount(logId);
      if (retryCount < 3) {
        setTimeout(() => this.retryEmail(logId), 300000); // 5分钟后重试
      }

      return { success: false, message: error.message, logId };
    }
  }

  /**
   * 发送欢迎邮件
   */
  async sendWelcomeEmail(email: string, userName: string): Promise<{ success: boolean; message: string }> {
    return this.sendEmail({
      to: email,
      subject: '欢迎使用公寓管家',
      templateCode: 'EMAIL_WELCOME',
      templateParams: { userName },
    });
  }

  /**
   * 发送合同邮件
   */
  async sendContractEmail(
    email: string,
    userName: string,
    contractPdfPath: string
  ): Promise<{ success: boolean; message: string }> {
    return this.sendEmail({
      to: email,
      subject: '租房合同',
      templateCode: 'EMAIL_CONTRACT',
      templateParams: { userName },
      attachments: [
        {
          filename: '租房合同.pdf',
          path: contractPdfPath,
        },
      ],
    });
  }

  /**
   * 发送账单邮件
   */
  async sendBillEmail(
    email: string,
    userName: string,
    billDetails: any
  ): Promise<{ success: boolean; message: string }> {
    const html = `
      <h2>尊敬的${userName}：</h2>
      <p>您有一笔新的账单，详情如下：</p>
      <table border="1" cellpadding="10" style="border-collapse: collapse;">
        <tr>
          <td>账单金额</td>
          <td>¥${billDetails.amount}</td>
        </tr>
        <tr>
          <td>到期日期</td>
          <td>${billDetails.dueDate}</td>
        </tr>
        <tr>
          <td>账单类型</td>
          <td>${billDetails.type}</td>
        </tr>
      </table>
      <p>请及时缴纳，谢谢！</p>
    `;

    return this.sendEmail({
      to: email,
      subject: '账单通知',
      html,
    });
  }

  /**
   * 批量发送邮件
   */
  async sendBatchEmail(
    emails: string[],
    subject: string,
    content: string
  ): Promise<{
    success: number;
    failed: number;
    results: Array<{ email: string; success: boolean; message: string }>;
  }> {
    const results = await Promise.all(
      emails.map(email => this.sendEmail({ to: email, subject, html: content }))
    );

    const success = results.filter(r => r.success).length;
    const failed = results.length - success;

    return {
      success,
      failed,
      results: emails.map((email, index) => ({
        email,
        success: results[index].success,
        message: results[index].message,
      })),
    };
  }

  /**
   * 渲染邮件模板
   */
  private async renderTemplate(templateCode: string, params: Record<string, string>): Promise<string> {
    // 简化处理，直接返回默认模板
    return '<p>邮件内容</p>';
  }

  /**
   * 创建邮件发送记录
   */
  private async createEmailLog(data: any): Promise<number> {
    // 简化处理，返回模拟ID
    return Math.floor(Math.random() * 1000000);
  }

  /**
   * 更新邮件发送记录
   */
  private async updateEmailLog(logId: number, data: any): Promise<void> {
    // 简化处理，不实际更新
    return;
  }

  /**
   * 获取重试次数
   */
  private async getRetryCount(logId: number): Promise<number> {
    // 简化处理，返回模拟重试次数
    return 0;
  }

  /**
   * 重试发送邮件
   */
  private async retryEmail(logId: number): Promise<void> {
    // 简化处理，不实际重试
    return;
  }

  /**
   * 查询发送记录
   */
  async getEmailLogs(filters: {
    email?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: EmailLog[]; total: number }> {
    // 简化处理，返回模拟数据
    return {
      list: [],
      total: 0
    };
  }

  /**
   * 获取发送统计
   */
  async getEmailStatistics(startDate: string, endDate: string): Promise<{
    total: number;
    success: number;
    failed: number;
    successRate: number;
  }> {
    // 简化处理，返回模拟数据
    return {
      total: 0,
      success: 0,
      failed: 0,
      successRate: 0
    };
  }

  /**
   * 测试邮件配置
   */
  async testEmailConfig(): Promise<{ success: boolean; message: string }> {
    try {
      await transporter.verify();
      return { success: true, message: '邮件配置正常' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export default new EmailService();
