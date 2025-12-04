import nodemailer from 'nodemailer';
import { logger } from '@/utils/logger';

// 邮件服务配置
const EMAIL_CONFIG = {
  host: process.env.SMTP_HOST || 'smtp.qq.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  },
  from: process.env.SMTP_FROM || 'noreply@apartment-management.com'
};

// 邮件模板接口
interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/**
 * 邮件服务
 */
export class EmailService {
  private static transporter: nodemailer.Transporter;

  /**
   * 初始化邮件服务
   */
  static async initialize(): Promise<void> {
    try {
      this.transporter = nodemailer.createTransporter(EMAIL_CONFIG);
      
      // 验证连接
      await this.transporter.verify();
      logger.info('✅ 邮件服务连接成功');
      
    } catch (error) {
      logger.error('❌ 邮件服务初始化失败:', error);
      logger.warn('⚠️ 邮件功能将不可用');
    }
  }

  /**
   * 发送邮件
   */
  static async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }): Promise<boolean> {
    if (!this.transporter) {
      logger.warn('邮件服务未初始化，跳过发送邮件');
      return false;
    }

    try {
      const mailOptions = {
        from: EMAIL_CONFIG.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.subject
      };

      const result = await this.transporter.sendMail(mailOptions);
      logger.info(`✅ 邮件发送成功: ${options.to} - ${options.subject}`);
      return true;
      
    } catch (error) {
      logger.error(`❌ 邮件发送失败: ${options.to}`, error);
      return false;
    }
  }

  /**
   * 发送密码重置邮件
   */
  static async sendPasswordResetEmail(data: {
    to: string;
    name: string;
    resetUrl: string;
    expiryHours: number;
  }): Promise<boolean> {
    const subject = '公寓管家 - 密码重置请求';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #1890ff; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #1890ff; color: white; text-decoration: none; border-radius: 4px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>公寓管家</h1>
          </div>
          <div class="content">
            <h2>密码重置请求</h2>
            <p>尊敬的 ${data.name}，</p>
            <p>我们收到了您的密码重置请求。请点击下面的链接来重置您的密码：</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${data.resetUrl}" class="button">重置密码</a>
            </p>
            <p>如果按钮无法点击，请复制以下链接到浏览器地址栏：</p>
            <p style="word-break: break-all; background: #eee; padding: 10px; border-radius: 4px;">
              ${data.resetUrl}
            </p>
            <p><strong>重要提示：</strong>此链接将在 ${data.expiryHours} 小时后过期。如果您没有请求重置密码，请忽略此邮件。</p>
          </div>
          <div class="footer">
            <p>此邮件由系统自动发送，请勿回复。</p>
            <p>© ${new Date().getFullYear()} 公寓管家 版权所有</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      公寓管家 - 密码重置请求
      
      尊敬的 ${data.name}，
      
      我们收到了您的密码重置请求。请使用以下链接来重置您的密码：
      
      ${data.resetUrl}
      
      此链接将在 ${data.expiryHours} 小时后过期。如果您没有请求重置密码，请忽略此邮件。
      
      此邮件由系统自动发送，请勿回复。
      © ${new Date().getFullYear()} 公寓管家 版权所有
    `;

    return this.sendEmail({
      to: data.to,
      subject,
      html,
      text
    });
  }

  /**
   * 发送密码重置成功通知
   */
  static async sendPasswordResetSuccessEmail(data: {
    to: string;
    name: string;
  }): Promise<boolean> {
    const subject = '公寓管家 - 密码重置成功';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #52c41a; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>公寓管家</h1>
          </div>
          <div class="content">
            <h2>密码重置成功</h2>
            <p>尊敬的 ${data.name}，</p>
            <p>您的密码已成功重置。</p>
            <p style="color: #52c41a; font-weight: bold;">✅ 密码重置操作已完成</p>
            <p><strong>安全提示：</strong></p>
            <ul>
              <li>请使用新密码登录系统</li>
              <li>建议定期更换密码以确保账户安全</li>
              <li>不要在多个网站使用相同的密码</li>
              <li>如非本人操作，请立即联系管理员</li>
            </ul>
          </div>
          <div class="footer">
            <p>此邮件由系统自动发送，请勿回复。</p>
            <p>© ${new Date().getFullYear()} 公寓管家 版权所有</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      公寓管家 - 密码重置成功
      
      尊敬的 ${data.name}，
      
      您的密码已成功重置。
      
      安全提示：
      - 请使用新密码登录系统
      - 建议定期更换密码以确保账户安全
      - 不要在多个网站使用相同的密码
      - 如非本人操作，请立即联系管理员
      
      此邮件由系统自动发送，请勿回复。
      © ${new Date().getFullYear()} 公寓管家 版权所有
    `;

    return this.sendEmail({
      to: data.to,
      subject,
      html,
      text
    });
  }

  /**
   * 发送欢迎邮件
   */
  static async sendWelcomeEmail(data: {
    to: string;
    name: string;
    username: string;
    loginUrl: string;
  }): Promise<boolean> {
    const subject = '欢迎使用公寓管家';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #722ed1; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #722ed1; color: white; text-decoration: none; border-radius: 4px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>公寓管家</h1>
          </div>
          <div class="content">
            <h2>欢迎加入公寓管家！</h2>
            <p>尊敬的 ${data.name}，</p>
            <p>恭喜您成功注册公寓管家系统！</p>
            <p>您的账户信息：</p>
            <ul>
              <li><strong>用户名：</strong>${data.username}</li>
              <li><strong>邮箱：</strong>${data.to}</li>
            </ul>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${data.loginUrl}" class="button">立即登录</a>
            </p>
            <p><strong>开始使用：</strong></p>
            <ol>
              <li>使用您的用户名和密码登录系统</li>
              <li>完善您的个人信息</li>
              <li>开始管理您的房源和租客</li>
              <li>如有任何问题，请联系系统管理员</li>
            </ol>
          </div>
          <div class="footer">
            <p>此邮件由系统自动发送，请勿回复。</p>
            <p>© ${new Date().getFullYear()} 公寓管家 版权所有</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      欢迎加入公寓管家！
      
      尊敬的 ${data.name}，
      
      恭喜您成功注册公寓管家系统！
      
      您的账户信息：
      - 用户名：${data.username}
      - 邮箱：${data.to}
      
      登录地址：${data.loginUrl}
      
      开始使用：
      1. 使用您的用户名和密码登录系统
      2. 完善您的个人信息
      3. 开始管理您的房源和租客
      4. 如有任何问题，请联系系统管理员
      
      此邮件由系统自动发送，请勿回复。
      © ${new Date().getFullYear()} 公寓管家 版权所有
    `;

    return this.sendEmail({
      to: data.to,
      subject,
      html,
      text
    });
  }

  /**
   * 关闭邮件服务
   */
  static async close(): Promise<void> {
    if (this.transporter) {
      await this.transporter.close();
      logger.info('🔌 邮件服务连接已关闭');
    }
  }
}

// 导出默认实例
export default EmailService;