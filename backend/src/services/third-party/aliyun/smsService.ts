import Core from '@alicloud/pop-core';
import { AppError } from '../../../utils/AppError';
import logger from '../../../config/logger';

/**
 * 阿里云短信服务
 */
export class SMSService {
  private client: Core;
  private signName: string;
  
  constructor() {
    // 初始化阿里云短信客户端
    const accessKeyId = process.env.ALIYUN_SMS_ACCESS_KEY_ID || '';
    const accessKeySecret = process.env.ALIYUN_SMS_ACCESS_KEY_SECRET || '';
    
    this.client = new Core({
      accessKeyId,
      accessKeySecret,
      endpoint: `https://dysmsapi.${process.env.ALIYUN_SMS_REGION || 'cn-hangzhou'}.aliyuncs.com`,
      apiVersion: '2017-05-25'
    });
    
    this.signName = process.env.ALIYUN_SMS_SIGN_NAME || '公寓管家';
    
    // 验证配置是否完整
    this.validateConfig();
  }
  
  /**
   * 验证配置是否完整
   */
  private validateConfig(): void {
    if (!process.env.ALIYUN_SMS_ACCESS_KEY_ID || !process.env.ALIYUN_SMS_ACCESS_KEY_SECRET) {
      logger.warn('阿里云短信服务配置不完整，短信功能可能无法正常使用');
    }
  }
  
  /**
   * 发送短信
   * @param phoneNumbers 手机号（多个手机号用逗号分隔）
   * @param templateCode 短信模板ID
   * @param templateParams 模板参数
   * @returns 发送结果
   */
  async sendSMS(
    phoneNumbers: string,
    templateCode: string,
    templateParams: Record<string, any>
  ): Promise<{ RequestId: string; Code: string; Message?: string }> {
    try {
      const params = {
        RegionId: process.env.ALIYUN_SMS_REGION || 'cn-hangzhou',
        PhoneNumbers: phoneNumbers,
        SignName: this.signName,
        TemplateCode: templateCode,
        TemplateParam: JSON.stringify(templateParams)
      };
      
      const requestOption = {
        method: 'POST'
      };
      
      logger.info(`发送短信到: ${phoneNumbers}, 模板: ${templateCode}`);
      const result = await this.client.request('SendSms', params, requestOption) as { RequestId: string; Code: string; Message?: string };
      
      if (result.Code === 'OK') {
        logger.info(`短信发送成功: ${result.RequestId}`);
        return result;
      } else {
        logger.error(`短信发送失败: ${result.Code}, ${result.Message}`);
        throw new AppError(`短信发送失败: ${result.Message || '未知错误'}`, 500);
      }
    } catch (error) {
      logger.error('阿里云短信服务调用失败:', error);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('短信服务暂时不可用', 503);
    }
  }
  
  /**
   * 发送验证码短信
   * @param phoneNumber 手机号
   * @param code 验证码
   * @param expireMinutes 过期时间（分钟）
   */
  async sendVerificationCode(
    phoneNumber: string,
    code: string,
    expireMinutes: number = 5
  ): Promise<{ RequestId: string; Code: string; Message?: string }> {
    // 这里使用的是通用验证码模板，实际项目中需要使用您申请的模板ID
    const templateCode = process.env.ALIYUN_SMS_VERIFICATION_TEMPLATE_CODE || 'SMS_123456789';
    return await this.sendSMS(phoneNumber, templateCode, {
      code,
      expireMinutes
    });
  }
  
  /**
   * 发送通知短信
   * @param phoneNumber 手机号
   * @param message 通知内容
   */
  async sendNotification(
    phoneNumber: string,
    message: string
  ): Promise<{ RequestId: string; Code: string; Message?: string }> {
    // 这里使用的是通用通知模板，实际项目中需要使用您申请的模板ID
    const templateCode = process.env.ALIYUN_SMS_NOTIFICATION_TEMPLATE_CODE || 'SMS_987654321';
    return await this.sendSMS(phoneNumber, templateCode, {
      message
    });
  }
  
  /**
   * 查询短信发送状态
   * @param bizId 短信发送流水号
   * @param phoneNumber 手机号
   */
  async querySendStatus(
    bizId: string,
    phoneNumber: string
  ): Promise<{ RequestId: string; SmsSendDetailDTOs: any[]; TotalCount: number }> {
    try {
      const params = {
        RegionId: process.env.ALIYUN_SMS_REGION || 'cn-hangzhou',
        PhoneNumber: phoneNumber,
        BizId: bizId,
        SendDate: new Date().toISOString().split('T')[0],
        PageSize: 10,
        CurrentPage: 1
      };
      
      const requestOption = {
        method: 'POST'
      };
      
      return await this.client.request('QuerySendDetails', params, requestOption) as { RequestId: string; SmsSendDetailDTOs: any[]; TotalCount: number };
    } catch (error) {
      logger.error('查询短信发送状态失败:', error);
      throw new AppError('查询短信状态失败', 500);
    }
  }
}

// 导出实例供默认使用
export default new SMSService();
