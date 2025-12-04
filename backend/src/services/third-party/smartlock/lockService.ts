/**
 * 门锁服务（Mock版本）
 * 支持智能门锁的基本操作和临时密码管理
 */

// Mock logger service
const logger = {
  info: (message: string, data?: any) => console.log(`INFO: ${message}`, data),
  error: (message: string, error?: any) => console.error(`ERROR: ${message}`, error)
};

// Mock AppError class
class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

// Mock data storage
const mockLocks: LockStatus[] = [
  {
    lockId: 'lock_001',
    isLocked: true,
    batteryLevel: 85,
    onlineStatus: true,
    lastUpdateTime: new Date().toISOString()
  },
  {
    lockId: 'lock_002',
    isLocked: true,
    batteryLevel: 60,
    onlineStatus: true,
    lastUpdateTime: new Date().toISOString()
  },
  {
    lockId: 'lock_003',
    isLocked: true,
    batteryLevel: 95,
    onlineStatus: false,
    lastUpdateTime: new Date(Date.now() - 3600000).toISOString()
  }
];

const mockTempPasswords: TemporaryPassword[] = [];
const mockUnlockRecords: UnlockRecord[] = [];

// 门锁类型枚举
export enum LockType {
  SMART_LOCK = 'smart_lock',
  BLE_LOCK = 'ble_lock',
  WIFI_LOCK = 'wifi_lock',
  ZIGBEE_LOCK = 'zigbee_lock'
}

// 临时密码类型枚举
export enum TempPasswordType {
  ONE_TIME = 'one_time',      // 一次性密码
  TIME_LIMITED = 'time_limited', // 时效性密码
  PERIOD_LIMITED = 'period_limited' // 周期性密码
}

// 门锁状态接口
export interface LockStatus {
  lockId: string;
  isLocked: boolean;
  batteryLevel: number;
  onlineStatus: boolean;
  lastUpdateTime: string;
}

// 临时密码接口
export interface TemporaryPassword {
  passwordId: string;
  lockId: string;
  password: string;
  type: TempPasswordType;
  startTime: string;
  endTime: string;
  validDays?: number[]; // 对于周期性密码，表示有效星期几
  validTimes?: { start: string; end: string }[]; // 对于周期性密码，表示有效时间段
  status: 'active' | 'used' | 'expired' | 'revoked';
  createTime: string;
  creator?: string;
}

// 开锁记录接口
export interface UnlockRecord {
  recordId: string;
  lockId: string;
  unlockTime: string;
  unlockMethod: string;
  unlockUser?: string;
  unlockPhone?: string;
  unlockResult: boolean;
  errorMessage?: string;
}

// 门锁服务接口
export interface ILockService {
  // 获取门锁状态
  getLockStatus(lockId: string): Promise<LockStatus>;
  
  // 开锁
  unlock(lockId: string): Promise<boolean>;
  
  // 关锁
  lock(lockId: string): Promise<boolean>;
  
  // 生成临时密码
  generateTemporaryPassword(params: GenerateTempPasswordParams): Promise<TemporaryPassword>;
  
  // 获取临时密码列表
  getTemporaryPasswords(lockId: string, status?: string): Promise<TemporaryPassword[]>;
  
  // 撤销临时密码
  revokeTemporaryPassword(passwordId: string): Promise<boolean>;
  
  // 清除所有临时密码
  clearAllTemporaryPasswords(lockId: string): Promise<boolean>;
  
  // 获取开锁记录
  getUnlockRecords(lockId: string, startTime: string, endTime: string): Promise<UnlockRecord[]>;
  
  // 更新门锁固件
  updateFirmware(lockId: string, firmwareUrl: string): Promise<boolean>;
}

// 生成临时密码参数
export interface GenerateTempPasswordParams {
  lockId: string;
  type: TempPasswordType;
  startTime: string;
  endTime: string;
  validDays?: number[];
  validTimes?: { start: string; end: string }[];
  creator?: string;
}

export class SmartLockService {
  private provider: MockLockProvider;
  
  constructor() {
    // 初始化模拟提供商
    logger.info('使用模拟门锁服务');
    this.provider = new MockLockProvider();
  }
  
  /**
   * 检查提供商初始化状态（mock版本中始终可用）
   */
  private async checkProvider(): Promise<void> {
    // 在mock版本中，我们总是假设provider已经初始化
    logger.info('门锁服务已初始化');
  }
  
  /**
   * 获取门锁状态
   * @param lockId 门锁ID
   */
  async getLockStatus(lockId: string): Promise<LockStatus> {
    await this.checkProvider();
    return this.provider.getLockStatus(lockId);
  }
  
  /**
   * 开锁
   * @param lockId 门锁ID
   */
  async unlock(lockId: string): Promise<boolean> {
    await this.checkProvider();
    logger.info(`尝试远程开锁: ${lockId}`);
    return this.provider.unlock(lockId);
  }
  
  /**
   * 关锁
   * @param lockId 门锁ID
   */
  async lock(lockId: string): Promise<boolean> {
    await this.checkProvider();
    logger.info(`尝试远程关锁: ${lockId}`);
    return this.provider.lock(lockId);
  }
  
  /**
   * 生成临时密码
   * @param params 临时密码参数
   */
  async generateTemporaryPassword(params: GenerateTempPasswordParams): Promise<TemporaryPassword> {
    await this.checkProvider();
    logger.info(`为门锁 ${params.lockId} 生成临时密码，类型: ${params.type}`);
    return this.provider.generateTemporaryPassword(params);
  }
  
  /**
   * 获取临时密码列表
   * @param lockId 门锁ID
   * @param status 密码状态（可选）
   */
  async getTemporaryPasswords(lockId: string, status?: string): Promise<TemporaryPassword[]> {
    await this.checkProvider();
    return this.provider.getTemporaryPasswords(lockId, status);
  }
  
  /**
   * 撤销临时密码
   * @param passwordId 密码ID
   */
  async revokeTemporaryPassword(passwordId: string): Promise<boolean> {
    await this.checkProvider();
    logger.info(`撤销临时密码: ${passwordId}`);
    return this.provider.revokeTemporaryPassword(passwordId);
  }
  
  /**
   * 清除所有临时密码
   * @param lockId 门锁ID
   */
  async clearAllTemporaryPasswords(lockId: string): Promise<boolean> {
    await this.checkProvider();
    logger.info(`清除门锁 ${lockId} 的所有临时密码`);
    return this.provider.clearAllTemporaryPasswords(lockId);
  }
  
  /**
   * 获取开锁记录
   * @param lockId 门锁ID
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  async getUnlockRecords(lockId: string, startTime: string, endTime: string): Promise<UnlockRecord[]> {
    await this.checkProvider();
    return this.provider.getUnlockRecords(lockId, startTime, endTime);
  }
  
  /**
   * 更新门锁固件
   * @param lockId 门锁ID
   * @param firmwareUrl 固件URL
   */
  async updateFirmware(lockId: string, firmwareUrl: string): Promise<boolean> {
    await this.checkProvider();
    logger.info(`更新门锁 ${lockId} 固件`);
    try {
      return await this.provider.updateFirmware(lockId, firmwareUrl);
    } catch (error) {
      logger.error(`更新门锁固件失败: ${(error as Error).message}`);
      throw new AppError(`固件更新失败: ${(error as Error).message}`, 500);
    }
  }
}

// 模拟门锁服务提供商（使用mock数据存储）
class MockLockProvider implements ILockService {
  async getLockStatus(lockId: string): Promise<LockStatus> {
    // 查找mock数据中的门锁
    const lock = mockLocks.find(l => l.lockId === lockId);
    
    if (lock) {
      // 更新最后更新时间
      lock.lastUpdateTime = new Date().toISOString();
      logger.info(`获取门锁状态成功: ${lockId}`);
      return { ...lock };
    }
    
    // 如果不存在，返回默认状态
    logger.info(`门锁不存在，返回默认状态: ${lockId}`);
    return {
      lockId,
      isLocked: true,
      batteryLevel: 90,
      onlineStatus: true,
      lastUpdateTime: new Date().toISOString()
    };
  }

  async unlock(lockId: string): Promise<boolean> {
    // 查找并更新门锁状态
    const lock = mockLocks.find(l => l.lockId === lockId);
    
    if (lock) {
      if (!lock.onlineStatus) {
        logger.error(`门锁离线，无法开锁: ${lockId}`);
        throw new AppError('门锁离线', 400);
      }
      
      lock.isLocked = false;
      lock.lastUpdateTime = new Date().toISOString();
      
      // 记录开锁记录
      const unlockRecord: UnlockRecord = {
        recordId: `record_${Date.now()}`,
        lockId,
        unlockTime: new Date().toISOString(),
        unlockMethod: 'remote',
        unlockResult: true
      };
      mockUnlockRecords.push(unlockRecord);
      
      logger.info(`开锁成功: ${lockId}`);
      return true;
    }
    
    logger.error(`门锁不存在: ${lockId}`);
    throw new AppError('门锁不存在', 404);
  }

  async lock(lockId: string): Promise<boolean> {
    // 查找并更新门锁状态
    const lock = mockLocks.find(l => l.lockId === lockId);
    
    if (lock) {
      if (!lock.onlineStatus) {
        logger.error(`门锁离线，无法关锁: ${lockId}`);
        throw new AppError('门锁离线', 400);
      }
      
      lock.isLocked = true;
      lock.lastUpdateTime = new Date().toISOString();
      logger.info(`关锁成功: ${lockId}`);
      return true;
    }
    
    logger.error(`门锁不存在: ${lockId}`);
    throw new AppError('门锁不存在', 404);
  }

  async generateTemporaryPassword(params: GenerateTempPasswordParams): Promise<TemporaryPassword> {
    try {
      // 生成随机6位密码
      const randomPassword = Math.floor(100000 + Math.random() * 900000).toString();
      
      const tempPassword: TemporaryPassword = {
        passwordId: `temp_${Date.now()}`,
        lockId: params.lockId,
        password: randomPassword,
        type: params.type,
        startTime: params.startTime,
        endTime: params.endTime,
        validDays: params.validDays,
        validTimes: params.validTimes,
        status: 'active',
        createTime: new Date().toISOString(),
        creator: params.creator
      };
      
      // 保存到mock数据
      mockTempPasswords.push(tempPassword);
      logger.info(`生成临时密码成功: ${params.lockId}, 类型: ${params.type}`);
      
      return tempPassword;
    } catch (error) {
      logger.error(`生成临时密码失败: ${(error as Error).message}`);
      throw new AppError('生成临时密码失败', 500);
    }
  }

  async getTemporaryPasswords(lockId: string, status?: string): Promise<TemporaryPassword[]> {
    // 根据lockId和status过滤密码
    let passwords = mockTempPasswords.filter(p => p.lockId === lockId);
    
    if (status) {
      passwords = passwords.filter(p => p.status === status);
    }
    
    // 更新过期密码状态
    const now = new Date();
    passwords.forEach(pass => {
      if (pass.endTime && new Date(pass.endTime) < now && pass.status === 'active') {
        pass.status = 'expired';
      }
    });
    
    logger.info(`获取临时密码列表: ${lockId}, 数量: ${passwords.length}`);
    return [...passwords];
  }

  async revokeTemporaryPassword(passwordId: string): Promise<boolean> {
    try {
      const password = mockTempPasswords.find(p => p.passwordId === passwordId);
      
      if (password) {
        password.status = 'revoked';
        logger.info(`撤销临时密码成功: ${passwordId}`);
        return true;
      }
      
      logger.error(`临时密码不存在: ${passwordId}`);
      throw new AppError('临时密码不存在', 404);
    } catch (error) {
      logger.error(`撤销临时密码失败: ${(error as Error).message}`);
      throw new AppError('撤销临时密码失败', 500);
    }
  }

  async clearAllTemporaryPasswords(lockId: string): Promise<boolean> {
    try {
      // 过滤出该门锁的所有临时密码并设置为已撤销
      mockTempPasswords.forEach(pass => {
        if (pass.lockId === lockId && pass.status === 'active') {
          pass.status = 'revoked';
        }
      });
      
      logger.info(`清除门锁所有临时密码成功: ${lockId}`);
      return true;
    } catch (error) {
      logger.error(`清除临时密码失败: ${(error as Error).message}`);
      throw new AppError('清除临时密码失败', 500);
    }
  }

  async getUnlockRecords(lockId: string, startTime: string, endTime: string): Promise<UnlockRecord[]> {
    // 根据时间范围过滤记录
    const filteredRecords = mockUnlockRecords.filter(record => 
      record.lockId === lockId &&
      record.unlockTime >= startTime &&
      record.unlockTime <= endTime
    );
    
    logger.info(`获取开锁记录: ${lockId}, 开始时间: ${startTime}, 结束时间: ${endTime}, 数量: ${filteredRecords.length}`);
    return [...filteredRecords];
  }

  async updateFirmware(lockId: string, firmwareUrl: string): Promise<boolean> {
    try {
      const lock = mockLocks.find(l => l.lockId === lockId);
      
      if (lock) {
        if (!lock.onlineStatus) {
          logger.error(`门锁离线，无法更新固件: ${lockId}`);
          throw new AppError('门锁离线', 400);
        }
        
        logger.info(`更新门锁固件成功: ${lockId}`);
        return true;
      }
      
      logger.error(`门锁不存在: ${lockId}`);
      throw new AppError('门锁不存在', 404);
    } catch (error) {
      logger.error(`更新固件失败: ${(error as Error).message}`);
      throw new AppError('更新固件失败', 500);
    }
  }
}

export default new SmartLockService();
