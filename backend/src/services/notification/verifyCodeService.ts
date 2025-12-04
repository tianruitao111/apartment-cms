/**
 * 验证码服务
 * 用于生成、存储和验证验证码
 */

import { logger } from '../../utils/logger';
import smsService from './smsService';
import emailService from './emailService';

// 验证码存储接口
interface VerifyCode {
  code: string;
  expiresAt: Date;
  attempts: number;
  type: 'sms' | 'email';
}

// 验证码存储（使用内存存储，生产环境建议使用Redis）
const verifyCodeStore = new Map<string, VerifyCode>();

// 验证码配置
const VERIFY_CODE_CONFIG = {
  LENGTH: 6,
  EXPIRES_IN: 5 * 60 * 1000, // 5分钟
  MAX_ATTEMPTS: 3,
  RESEND_INTERVAL: 60 * 1000, // 1分钟
};

// 验证码类型
const VERIFY_CODE_TYPES = {
  LOGIN: 'login',
  REGISTER: 'register',
  FORGOT_PASSWORD: 'forgot_password',
} as const;

type VerifyCodeType = typeof VERIFY_CODE_TYPES[keyof typeof VERIFY_CODE_TYPES];

class VerifyCodeService {
  /**
   * 生成随机验证码
   */
  private generateCode(): string {
    const chars = '0123456789';
    let code = '';
    for (let i = 0; i < VERIFY_CODE_CONFIG.LENGTH; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * 生成唯一键
   */
  private generateKey(target: string, type: 'sms' | 'email'): string {
    return `${type}:${target}`;
  }

  /**
   * 发送验证码
   */
  async sendVerifyCode(
    target: string,
    codeType: VerifyCodeType,
    channel: 'sms' | 'email'
  ): Promise<{ success: boolean; message: string }> {
    try {
      // 生成验证码
      const code = this.generateCode();
      const key = this.generateKey(target, channel);
      const expiresAt = new Date(Date.now() + VERIFY_CODE_CONFIG.EXPIRES_IN);

      // 检查是否可以重新发送
      const existingCode = verifyCodeStore.get(key);
      if (existingCode) {
        const timeSinceLastSend = Date.now() - existingCode.expiresAt.getTime() + VERIFY_CODE_CONFIG.EXPIRES_IN;
        if (timeSinceLastSend < VERIFY_CODE_CONFIG.RESEND_INTERVAL) {
          return {
            success: false,
            message: `请${Math.ceil((VERIFY_CODE_CONFIG.RESEND_INTERVAL - timeSinceLastSend) / 1000)}秒后重试`,
          };
        }
      }

      // 存储验证码
      verifyCodeStore.set(key, {
        code,
        expiresAt,
        attempts: 0,
        type: channel,
      });

      // 发送验证码
      if (channel === 'sms') {
        const result = await smsService.sendVerifyCode(target, code);
        if (!result.success) {
          return { success: false, message: `短信发送失败: ${result.message}` };
        }
      } else {
        // 生成邮箱内容
        const emailContent = `
          <h2>验证码</h2>
          <p>您的验证码为：<strong>${code}</strong></p>
          <p>验证码有效期为5分钟，请勿泄露给他人。</p>
          <p>如果您没有请求该验证码，请忽略此邮件。</p>
        `;

        const result = await emailService.sendEmail({
          to: target,
          subject: '公寓管家验证码',
          html: emailContent,
        });

        if (!result.success) {
          return { success: false, message: `邮箱发送失败: ${result.message}` };
        }
      }

      logger.info(`验证码发送成功`, { target, channel, codeType });
      return { success: true, message: `${channel === 'sms' ? '短信' : '邮箱'}验证码发送成功` };
    } catch (error) {
      logger.error(`发送验证码失败`, { target, channel, error });
      return { success: false, message: `发送验证码失败: ${error instanceof Error ? error.message : '未知错误'}` };
    }
  }

  /**
   * 验证验证码
   */
  verifyCode(
    target: string,
    code: string,
    channel: 'sms' | 'email'
  ): { success: boolean; message: string } {
    const key = this.generateKey(target, channel);
    const verifyCode = verifyCodeStore.get(key);

    // 检查验证码是否存在
    if (!verifyCode) {
      return { success: false, message: '验证码不存在或已过期' };
    }

    // 检查验证码是否过期
    if (new Date() > verifyCode.expiresAt) {
      verifyCodeStore.delete(key);
      return { success: false, message: '验证码已过期' };
    }

    // 检查验证码是否正确
    if (verifyCode.code !== code) {
      // 增加尝试次数
      const newAttempts = verifyCode.attempts + 1;
      verifyCodeStore.set(key, {
        ...verifyCode,
        attempts: newAttempts,
      });

      // 检查尝试次数是否超过限制
      if (newAttempts >= VERIFY_CODE_CONFIG.MAX_ATTEMPTS) {
        verifyCodeStore.delete(key);
        return { success: false, message: '验证码错误次数过多，请重新获取' };
      }

      return { success: false, message: `验证码错误，还有${VERIFY_CODE_CONFIG.MAX_ATTEMPTS - newAttempts}次机会` };
    }

    // 验证码正确，删除验证码
    verifyCodeStore.delete(key);
    return { success: true, message: '验证码验证成功' };
  }

  /**
   * 清除过期验证码
   */
  clearExpiredCodes(): void {
    const now = new Date();
    let deletedCount = 0;
    
    // 使用数组方式迭代，避免Map迭代器问题
    const keysToDelete: string[] = [];
    verifyCodeStore.forEach((verifyCode, key) => {
      if (now > verifyCode.expiresAt) {
        keysToDelete.push(key);
        deletedCount++;
      }
    });
    
    // 批量删除过期验证码
    keysToDelete.forEach(key => {
      verifyCodeStore.delete(key);
    });

    if (deletedCount > 0) {
      logger.info(`清除过期验证码`, { deletedCount });
    }
  }

  /**
   * 获取验证码状态
   */
  getCodeStatus(target: string, channel: 'sms' | 'email'): {
    exists: boolean;
    expiresAt?: Date;
    attempts: number;
  } {
    const key = this.generateKey(target, channel);
    const verifyCode = verifyCodeStore.get(key);

    if (!verifyCode) {
      return { exists: false, attempts: 0 };
    }

    return {
      exists: true,
      expiresAt: verifyCode.expiresAt,
      attempts: verifyCode.attempts,
    };
  }
}

// 定期清除过期验证码
const verifyCodeService = new VerifyCodeService();
setInterval(() => verifyCodeService.clearExpiredCodes(), 60 * 1000); // 每分钟清除一次

export default verifyCodeService;
export { VERIFY_CODE_TYPES };