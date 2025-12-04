// 导入所需模块
import { AppError } from '../../../utils/AppError';
import { logger } from '../../../utils/logger';

// 动态导入腾讯云SDK，避免类型错误
let tencentcloud: any = null;
try {
  tencentcloud = require('tencentcloud-sdk-nodejs');
} catch (error) {
  logger.warn('腾讯云SDK未安装或无法加载');
}

// 动态获取SmsClient
const getSmsClient = () => {
  if (!tencentcloud || !tencentcloud.sms || !tencentcloud.sms.v20210111) {
    throw new AppError('腾讯云SDK未正确初始化', 500);
  }
  return tencentcloud.sms.v20210111.Client;
};

export class TencentSMSService {
  private client: any | null = null;
  private appId: string;
  private signName: string;
  
  constructor() {
    this.appId = process.env.TENCENT_SMS_APP_ID || '';
    this.signName = process.env.TENCENT_SMS_SIGN_NAME || '公寓管家';
    
    // 初始化腾讯云短信客户端
    this.initClient();
  }
  
  /**
   * 初始化腾讯云短信客户端
   */
  private initClient(): void {
    try {
      if (!process.env.TENCENT_SMS_SECRET_ID || !process.env.TENCENT_SMS_SECRET_KEY || !this.appId) {
        logger.warn('腾讯云短信服务配置不完整，短信功能可能无法正常使用');
        return;
      }
      
      const clientConfig = {
        credential: {
          secretId: process.env.TENCENT_SMS_SECRET_ID,
          secretKey: process.env.TENCENT_SMS_SECRET_KEY
        },
        region: process.env.TENCENT_SMS_REGION || 'ap-guangzhou',
        profile: {
          httpProfile: {
            endpoint: 'sms.tencentcloudapi.com'
          }
        }
      };
      
      const SmsClient = getSmsClient();
      this.client = new SmsClient(clientConfig);
      logger.info('腾讯云SMS客户端初始化完成');
    } catch (error) {
      logger.error('腾讯云短信客户端初始化失败', { error: (error as Error).message });
      this.client = null;
    }
  }
  
  /**
   * 检查客户端初始化状态
   */
  private checkClient(): void {
    if (!this.client) {
      throw new AppError('腾讯云短信客户端未初始化', 500);
    }
  }
  
  /**
   * 发送短信
   */
  public async sendSMS(
    phoneNumbers: any,
    templateId: any,
    templateParams: any
  ): Promise<any> {
    try {
      this.checkClient();
      
      const params: any = {
        PhoneNumberSet: phoneNumbers.map((phone: any) => phone.startsWith('+86') ? phone : `+86${phone}`),
        TemplateId: templateId,
        SignName: this.signName,
        TemplateParamSet: templateParams,
        SmsSdkAppId: this.appId
      };
      
      logger.info(`发送腾讯云短信到: ${phoneNumbers.join(', ')}, 模板: ${templateId}`);
      const result = await this.client.SendSms(params);
      
      // 检查发送状态
      const sendStatus = result.SendStatusSet?.[0];
      if (sendStatus && sendStatus.Code === 'Ok') {
        logger.info(`腾讯云短信发送成功`);
        return result;
      } else {
        const errorCode = sendStatus?.Code || 'UnknownError';
        const errorMsg = sendStatus?.Message || '发送失败';
        logger.error(`腾讯云短信发送失败: ${errorCode}, ${errorMsg}`);
        throw new AppError(`短信发送失败: ${errorMsg}`, 500);
      }
    } catch (error) {
      logger.error('腾讯云短信服务调用失败:', { error: (error as Error).message });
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
  ): Promise<void> {
    // 这里使用的是通用验证码模板，实际项目中需要使用您申请的模板ID
    const templateId = '1234567'; // 请替换为实际的模板ID
    await this.sendSMS([phoneNumber], templateId, [code, `${expireMinutes}`]);
  }
  
  /**
   * 发送通知短信
   * @param phoneNumber 手机号
   * @param message 通知内容
   */
  async sendNotification(
    phoneNumber: string,
    message: string
  ): Promise<void> {
    // 这里使用的是通用通知模板，实际项目中需要使用您申请的模板ID
    const templateId = '7654321'; // 请替换为实际的模板ID
    await this.sendSMS([phoneNumber], templateId, [message]);
  }
  
  /**
   * 查询短信发送状态
   * @param messageId 短信发送流水号
   * @param phoneNumber 手机号
   */
  async querySendStatus(
    messageId: string,
    phoneNumber: string
  ): Promise<any> {
    try {
      this.checkClient();
      
      const params = {
        SmsSdkAppId: this.appId,
        PhoneNumber: phoneNumber.startsWith('+86') ? phoneNumber : `+86${phoneNumber}`,
        SendDate: new Date().toISOString().slice(0, 8), // 格式：20240101
        MessageId: messageId,
        Limit: 10,
        Offset: 0
      };
      
      logger.info(`查询腾讯云短信发送状态: ${messageId}`);
      return await this.client.DescribeSmsDetail(params);
    } catch (error) {
      logger.error('查询腾讯云短信发送状态失败:', error);
      throw new AppError('查询短信状态失败', 500);
    }
  }
  
  /**
   * 获取短信发送统计
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  async getSendStatistics(
    startTime: string,
    endTime: string
  ): Promise<any> {
    try {
      this.checkClient();
      
      const params = {
        SmsSdkAppId: this.appId,
        StartDateTime: Math.floor(new Date(startTime).getTime() / 1000),
        EndDateTime: Math.floor(new Date(endTime).getTime() / 1000),
        Limit: 100,
        Offset: 0
      };
      
      logger.info(`获取腾讯云短信发送统计: ${startTime} - ${endTime}`);
      return await this.client.DescribeSmsStatistics(params);
    } catch (error) {
      logger.error('获取腾讯云短信发送统计失败:', error);
      throw new AppError('获取短信统计失败', 500);
    }
  }
}

// 导出类和默认实例
export default new TencentSMSService();
