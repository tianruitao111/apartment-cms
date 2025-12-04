// 导出服务集成管理器和相关工具
import { 
  thirdPartyService, 
  initThirdPartyServices,
  ThirdPartyServiceManager 
} from './serviceIntegration';

// 导出服务类
import { SMSService } from './aliyun/smsService';
import OSSService from './aliyun/ossService';
import { TencentSMSService } from './tencent/smsService';
import { AMapService } from './amap/mapService';
import { SmartLockService } from './smartlock/lockService';

// 导出类型定义
export * from './aliyun/smsService';
export * from './aliyun/ossService';
export * from './tencent/smsService';
export * from './amap/mapService';
export * from './smartlock/lockService';

// 导出管理器相关
export {
  thirdPartyService,
  initThirdPartyServices,
  ThirdPartyServiceManager
};

// 导出默认值
export default {
  // 服务实例
  thirdPartyService,
  initThirdPartyServices,
  
  // 服务类
  SMSService,
  OSSService,
  TencentSMSService,
  AMapService,
  SmartLockService,
  
  // 管理器
  ThirdPartyServiceManager
};
