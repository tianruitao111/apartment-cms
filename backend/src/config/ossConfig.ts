/**
 * 阿里云OSS配置指南
 * 说明：
 * 1. 此文件包含OSS Bucket的创建和配置指南
 * 2. 实际部署前需要在阿里云控制台创建对应的Bucket并配置
 */

// OSS Bucket配置信息
export const OSS_CONFIG = {
  // 默认Bucket配置
  DEFAULT_BUCKET: {
    name: 'apartment-management', // Bucket名称
    region: 'oss-cn-hangzhou', // 地域节点
    acl: 'private', // 访问权限：private/public-read/public-read-write
    storageClass: 'Standard', // 存储类型：Standard/IA/Archive
    versioning: false, // 是否开启版本控制
    auditStatus: '待创建' // 创建状态：待创建/已创建/配置中
  },
  
  // 目录结构规划
  DIRECTORY_STRUCTURE: {
    // 用户相关文件
    USER: 'user/',
    USER_AVATAR: 'user/avatar/',
    USER_DOCUMENT: 'user/document/',
    
    // 房源相关文件
    PROPERTY: 'property/',
    PROPERTY_IMAGE: 'property/image/',
    PROPERTY_VIDEO: 'property/video/',
    PROPERTY_DOCUMENT: 'property/document/',
    
    // 合同相关文件
    CONTRACT: 'contract/',
    CONTRACT_TEMPLATE: 'contract/template/',
    CONTRACT_FILE: 'contract/file/',
    
    // 公共文件
    PUBLIC: 'public/',
    PUBLIC_IMAGE: 'public/image/',
    PUBLIC_FILE: 'public/file/',
    
    // 临时文件
    TEMP: 'temp/',
    
    // 日志文件
    LOG: 'log/'
  },
  
  // CDN配置
  CDN: {
    enabled: true, // 是否启用CDN
    domain: '', // CDN加速域名（创建后填入）
    originDomain: '', // 源站域名
    httpsEnabled: true, // 是否启用HTTPS
    cacheTime: 3600 // 缓存时间（秒）
  }
};

/**
 * 阿里云OSS Bucket创建步骤：
 * 1. 登录阿里云控制台：https://oss.console.aliyun.com/
 * 2. 点击「创建Bucket」按钮
 * 3. 填写Bucket名称（建议使用apartment-management）
 * 4. 选择地域（建议选择离业务近的地域，如华东1-杭州）
 * 5. 选择存储类型（标准存储Standard）
 * 6. 设置访问权限为「私有」（默认）
 * 7. 其他选项保持默认，点击「确定」创建
 */

/**
 * OSS Bucket配置步骤：
 * 1. 跨域资源共享（CORS）配置：
 *    - 进入Bucket -> 权限管理 -> 跨域设置
 *    - 点击「创建规则」
 *    - 来源：设置为您的前端域名，如https://yourdomain.com或*（开发环境）
 *    - 允许Methods：GET, POST, PUT, DELETE, OPTIONS
 *    - 允许Headers：* 
 *    - 暴露Headers：ETag
 *    - 缓存时间：0秒
 *    - 点击「确定」
 * 
 * 2. 生命周期管理（可选）：
 *    - 进入Bucket -> 基础设置 -> 生命周期管理
 *    - 可为临时文件设置过期自动删除
 *    - 可为低频访问文件设置自动转储
 * 
 * 3. CDN加速配置（可选）：
 *    - 登录阿里云CDN控制台：https://cdn.console.aliyun.com/
 *    - 添加加速域名，源站设置为OSS的外网访问域名
 *    - 配置HTTPS证书
 *    - 配置缓存规则
 */

/**
 * 安全最佳实践：
 * 1. 使用RAM子账号进行授权，避免使用主账号
 * 2. 为RAM账号设置最小权限原则
 * 3. 开启版本控制保护重要文件
 * 4. 定期轮换访问密钥
 * 5. 配置访问日志，便于审计
 * 6. 对于重要数据，开启服务端加密
 */

/**
 * 性能优化建议：
 * 1. 使用CDN加速访问静态资源
 * 2. 合理设置缓存策略
 * 3. 对大文件使用分片上传
 * 4. 批量操作时使用批量API
 * 5. 合理选择存储类型，降低成本
 */

// 导出默认配置
export default {
  OSS_CONFIG
};
