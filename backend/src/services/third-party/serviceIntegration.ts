import { SMSService } from './aliyun/smsService';
import OSSService from './aliyun/ossService';
import { TencentSMSService } from './tencent/smsService';
import { AMapService } from './amap/mapService';
import { SmartLockService } from './smartlock/lockService';
import logger from '../../config/logger';

/**
 * 第三方服务集成管理器
 * 统一管理和初始化所有第三方服务
 */
export class ThirdPartyServiceManager {
  private smsService: SMSService | null = null;
  private ossService: OSSService | null = null;
  private tencentSMSService: TencentSMSService | null = null;
  private mapService: AMapService | null = null;
  private smartLockService: SmartLockService | null = null;
  
  private static instance: ThirdPartyServiceManager;
  
  /**
   * 获取单例实例
   */
  public static getInstance(): ThirdPartyServiceManager {
    if (!ThirdPartyServiceManager.instance) {
      ThirdPartyServiceManager.instance = new ThirdPartyServiceManager();
    }
    return ThirdPartyServiceManager.instance;
  }
  
  /**
   * 初始化所有第三方服务
   */
  public initAllServices(): void {
    try {
      logger.info('开始初始化第三方服务...');
      
      // 初始化阿里云短信服务
      this.smsService = new SMSService();
      logger.info('阿里云短信服务初始化完成');
      
      // 初始化阿里云OSS服务
      this.ossService = new OSSService();
      logger.info('阿里云OSS服务初始化完成');
      
      // 初始化腾讯云短信服务（备用）
      this.tencentSMSService = new TencentSMSService();
      logger.info('腾讯云短信服务初始化完成');
      
      // 初始化高德地图服务
      this.mapService = new AMapService();
      logger.info('高德地图服务初始化完成');
      
      // 初始化智能门锁服务
      this.smartLockService = new SmartLockService();
      logger.info('智能门锁服务初始化完成');
      
      logger.info('所有第三方服务初始化完成');
    } catch (error) {
      logger.error('第三方服务初始化失败:', (error as Error).message);
      throw error;
    }
  }
  
  /**
   * 获取短信服务
   */
  public getSMSService(): SMSService {
    if (!this.smsService) {
      this.smsService = new SMSService();
    }
    return this.smsService;
  }
  
  /**
   * 获取OSS存储服务
   */
  public getOSSService(): OSSService {
    if (!this.ossService) {
      this.ossService = new OSSService();
    }
    return this.ossService;
  }
  
  /**
   * 获取腾讯云短信服务（备用）
   */
  public getTencentSMSService(): TencentSMSService {
    if (!this.tencentSMSService) {
      this.tencentSMSService = new TencentSMSService();
    }
    return this.tencentSMSService;
  }
  
  /**
   * 获取地图服务
   */
  public getMapService(): AMapService {
    if (!this.mapService) {
      this.mapService = new AMapService();
    }
    return this.mapService;
  }
  
  /**
   * 获取智能门锁服务
   */
  public getSmartLockService(): SmartLockService {
    if (!this.smartLockService) {
      this.smartLockService = new SmartLockService();
    }
    return this.smartLockService;
  }
}

/**
 * 提供默认导出的单例实例
 */
export const thirdPartyService = ThirdPartyServiceManager.getInstance();

/**
 * 第三方服务模块的初始化函数
 * 在应用启动时调用此函数以初始化所有第三方服务
 */
export const initThirdPartyServices = (): void => {
  thirdPartyService.initAllServices();
};
