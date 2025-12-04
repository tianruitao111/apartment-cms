/**
 * 短信服务 - Mock版本
 * 模拟阿里云和腾讯云短信发送
 */

// Mock数据存储
interface SmsLog {
  id: number;
  phone: string;
  content: string;
  template_code: string;
  template_params: string;
  provider: string;
  status: string;
  biz_id?: string;
  error_code?: string;
  error_message?: string;
  retry_count: number;
  created_at: Date;
  sent_at?: Date;
}

// 模拟数据库存储
let mockSmsLogs: SmsLog[] = [];
let nextLogId = 1;

// 模拟模板
const mockTemplates = {
  'SMS_VERIFY_CODE': '您的验证码为${code}，有效期${minutes}分钟，请勿泄露给他人。',
  'SMS_CONTRACT_SIGN': '尊敬的用户，您有一份新的合同需要签署，请及时查看。',
  'SMS_PAYMENT_REMIND': '尊敬的用户，您有一笔金额为${amount}元的账单即将到期，请于${dueDate}前缴纳。',
  'SMS_REPAIR_ACCEPT': '尊敬的用户，您的报修订单${orderNo}已受理，我们将尽快安排处理。'
};

// 模拟logger
const logger = {
  info: (message: string, ...args: any[]) => console.log(`[SMS INFO] ${message}`, ...args),
  error: (message: string, ...args: any[]) => console.error(`[SMS ERROR] ${message}`, ...args)
};

interface SendSmsOptions {
  phone: string;
  templateCode: string;
  templateParams?: Record<string, string>;
  provider?: 'aliyun' | 'tencent';
}

class SmsService {
  /**
   * 发送短信（统一接口）- Mock版本
   */
  async sendSms(options: SendSmsOptions): Promise<{ success: boolean; message: string; logId?: number }> {
    const { phone, templateCode, templateParams = {}, provider = 'aliyun' } = options;

    // 验证手机号
    if (!this.validatePhone(phone)) {
      return { success: false, message: '手机号格式不正确' };
    }

    // 创建发送记录
    const logId = this.createSmsLog({
      phone,
      templateCode,
      templateParams,
      provider,
    });

    try {
      // 模拟发送短信（90%成功率）
      const isSuccess = Math.random() > 0.1;
      const bizId = isSuccess ? `mock_${provider}_${Date.now()}` : undefined;
      
      // 更新发送记录
      this.updateSmsLog(logId, {
        status: 'success',
        biz_id: bizId,
        sent_at: new Date(),
      });

      logger.info('短信发送成功', { logId, phone });
      return { success: true, message: '发送成功', logId };
    } catch (error: any) {
      // 更新失败记录
      this.updateSmsLog(logId, {
        status: 'failed',
        error_code: error.code || 'UNKNOWN',
        error_message: error.message || '模拟发送失败',
      });

      // 如果失败且重试次数小于3次，加入重试队列
      const retryCount = this.getRetryCount(logId);
      if (retryCount < 3) {
        setTimeout(() => this.retrySms(logId), 100); // 缩短重试时间以便测试
      }

      return { success: false, message: error.message || '模拟发送失败', logId };
    }
  }

  /**
   * 发送验证码 - Mock版本
   */
  async sendVerifyCode(phone: string, code: string): Promise<{ success: boolean; message: string }> {
    return this.sendSms({
      phone,
      templateCode: 'SMS_VERIFY_CODE',
      templateParams: {
        code,
        minutes: '5',
      },
    });
  }

  /**
   * 发送合同签署通知 - Mock版本
   */
  async sendContractNotice(phone: string): Promise<{ success: boolean; message: string }> {
    return this.sendSms({
      phone,
      templateCode: 'SMS_CONTRACT_SIGN',
    });
  }

  /**
   * 发送缴费提醒 - Mock版本
   */
  async sendPaymentReminder(phone: string, amount: number, dueDate: string): Promise<{ success: boolean; message: string }> {
    return this.sendSms({
      phone,
      templateCode: 'SMS_PAYMENT_REMIND',
      templateParams: {
        amount: amount.toString(),
        dueDate,
      },
    });
  }

  /**
   * 发送报修受理通知 - Mock版本
   */
  async sendRepairNotice(phone: string, orderNo: string): Promise<{ success: boolean; message: string }> {
    return this.sendSms({
      phone,
      templateCode: 'SMS_REPAIR_ACCEPT',
      templateParams: {
        orderNo,
      },
    });
  }

  /**
   * 批量发送短信 - Mock版本
   */
  async sendBatchSms(phones: string[], templateCode: string, templateParams?: Record<string, string>): Promise<{
    success: number;
    failed: number;
    results: Array<{ phone: string; success: boolean; message: string }>;
  }> {
    const results = await Promise.all(
      phones.map(phone => this.sendSms({ phone, templateCode, templateParams }))
    );

    const success = results.filter(r => r.success).length;
    const failed = results.length - success;

    return {
      success,
      failed,
      results: phones.map((phone, index) => ({
        phone,
        success: results[index].success,
        message: results[index].message,
      })),
    };
  }

  /**
   * 创建短信发送记录 - Mock版本
   */
  private createSmsLog(data: {
    phone: string;
    templateCode: string;
    templateParams: Record<string, string>;
    provider: string;
  }): number {
    const content = this.getTemplateContent(data.templateCode, data.templateParams);
    
    const newLog: SmsLog = {
      id: nextLogId++,
      phone: data.phone,
      content,
      template_code: data.templateCode,
      template_params: JSON.stringify(data.templateParams),
      provider: data.provider,
      status: 'pending',
      retry_count: 0,
      created_at: new Date()
    };
    
    mockSmsLogs.push(newLog);
    return newLog.id;
  }

  /**
   * 更新短信发送记录 - Mock版本
   */
  private updateSmsLog(logId: number, data: any): void {
    const logIndex = mockSmsLogs.findIndex(log => log.id === logId);
    if (logIndex !== -1) {
      mockSmsLogs[logIndex] = { ...mockSmsLogs[logIndex], ...data };
    }
  }

  /**
   * 获取重试次数 - Mock版本
   */
  private getRetryCount(logId: number): number {
    const log = mockSmsLogs.find(log => log.id === logId);
    return log?.retry_count || 0;
  }

  /**
   * 重试发送短信 - Mock版本
   */
  private async retrySms(logId: number): Promise<void> {
    const log = mockSmsLogs.find(log => log.id === logId);
    if (!log) return;

    // 增加重试次数
    this.updateSmsLog(logId, { retry_count: (log.retry_count || 0) + 1 });

    // 重新发送（80%成功率）
    const isSuccess = Math.random() > 0.2;
    const bizId = isSuccess ? `retry_${log.provider}_${Date.now()}` : undefined;
    
    this.updateSmsLog(logId, {
      status: isSuccess ? 'success' : 'failed',
      biz_id: bizId,
      error_message: isSuccess ? undefined : '重试失败',
      sent_at: new Date()
    });

    logger.info(`短信重试${isSuccess ? '成功' : '失败'}`, { logId, retryCount: (log.retry_count || 0) + 1 });
  }

  /**
   * 获取模板内容 - Mock版本
   */
  private getTemplateContent(templateCode: string, params: Record<string, string>): string {
    let content = mockTemplates[templateCode as keyof typeof mockTemplates] || '短信内容';
    
    Object.keys(params).forEach(key => {
      const regex = new RegExp(`\\$\\{${key}\\}`, 'g');
      content = content.replace(regex, params[key]);
    });

    return content;
  }

  /**
   * 验证手机号
   */
  private validatePhone(phone: string): boolean {
    return /^1[3-9]\d{9}$/.test(phone);
  }

  /**
   * 查询发送记录 - Mock版本
   */
  async getSmsLogs(filters: {
    phone?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: SmsLog[]; total: number }> {
    const { phone, status, startDate, endDate, page = 1, pageSize = 20 } = filters;
    
    // 过滤日志
    let filteredLogs = [...mockSmsLogs];
    
    if (phone) {
      filteredLogs = filteredLogs.filter(log => log.phone === phone);
    }

    if (status) {
      filteredLogs = filteredLogs.filter(log => log.status === status);
    }

    if (startDate) {
      const start = new Date(startDate);
      filteredLogs = filteredLogs.filter(log => log.created_at >= start);
    }

    if (endDate) {
      const end = new Date(endDate);
      filteredLogs = filteredLogs.filter(log => log.created_at <= end);
    }

    // 排序
    filteredLogs.sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

    // 分页
    const total = filteredLogs.length;
    const offset = (page - 1) * pageSize;
    const paginatedLogs = filteredLogs.slice(offset, offset + pageSize);

    return {
      list: paginatedLogs,
      total,
    };
  }

  /**
   * 获取发送统计 - Mock版本
   */
  async getSmsStatistics(startDate: string, endDate: string): Promise<{
    total: number;
    success: number;
    failed: number;
    successRate: number;
  }> {
    // 过滤时间范围内的日志
    const filteredLogs = mockSmsLogs.filter(log => {
      const logDate = log.created_at;
      return logDate >= new Date(startDate) && logDate <= new Date(endDate);
    });

    const total = filteredLogs.length;
    const success = filteredLogs.filter(log => log.status === 'success').length;
    const failed = filteredLogs.filter(log => log.status === 'failed').length;
    const successRate = total > 0 ? (success / total) * 100 : 0;

    return {
      total,
      success,
      failed,
      successRate: Math.round(successRate * 100) / 100,
    };
  }
}

export default new SmsService();