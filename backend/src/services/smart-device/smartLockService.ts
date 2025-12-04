/**
 * 智能门锁服务
 * 支持多厂商门锁（科技侠、云丁、Sciener等）
 */

import axios from 'axios';
import crypto from 'crypto';
import { db } from '../../config/database';

interface LockInfo {
  id: number;
  lock_id: string;
  lock_name: string;
  status: string;
  battery_level: number;
}

interface UnlockRecord {
  id: number;
  lock_id: number;
  user_name: string;
  unlock_type: string;
  unlock_time: Date;
  status: string;
}

class SmartLockService {
  private apiUrl: string;
  private appId: string;
  private appSecret: string;

  constructor() {
    this.apiUrl = process.env.SMART_LOCK_API_URL || 'https://api.example.com';
    this.appId = process.env.SMART_LOCK_APP_ID || '';
    this.appSecret = process.env.SMART_LOCK_APP_SECRET || '';
  }

  /**
   * 绑定门锁
   */
  async bindLock(data: {
    propertyId: number;
    lockId: string;
    lockName: string;
    manufacturer: string;
    model?: string;
    macAddress?: string;
  }): Promise<{ success: boolean; message: string; lockInfo?: LockInfo }> {
    try {
      // 验证门锁是否已绑定
      const existing = await db.query(
        'SELECT * FROM smart_locks WHERE lock_id = ?',
        [data.lockId]
      );

      if (existing.length > 0) {
        return { success: false, message: '门锁已被绑定' };
      }

      // 调用厂商API验证门锁
      const lockInfo = await this.validateLockWithManufacturer(data.lockId, data.manufacturer);
      if (!lockInfo.success) {
        return { success: false, message: '门锁验证失败' };
      }

      // 保存门锁信息
      const result = await db.query(
        `INSERT INTO smart_locks (property_id, lock_id, lock_name, manufacturer, model, mac_address, status, battery_level, installed_at)
         VALUES (?, ?, ?, ?, ?, ?, 'online', ?, NOW())`,
        [
          data.propertyId,
          data.lockId,
          data.lockName,
          data.manufacturer,
          data.model,
          data.macAddress,
          lockInfo.batteryLevel || 100,
        ]
      );

      return {
        success: true,
        message: '绑定成功',
        lockInfo: {
          id: result.insertId,
          lock_id: data.lockId,
          lock_name: data.lockName,
          status: 'online',
          battery_level: lockInfo.batteryLevel || 100,
        },
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 解绑门锁
   */
  async unbindLock(lockId: number): Promise<{ success: boolean; message: string }> {
    try {
      // 删除所有密码
      await db.query('DELETE FROM lock_passwords WHERE lock_id = ?', [lockId]);

      // 删除门锁
      await db.query('DELETE FROM smart_locks WHERE id = ?', [lockId]);

      return { success: true, message: '解绑成功' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 生成临时密码
   */
  async generateTemporaryPassword(data: {
    lockId: number;
    userId?: number;
    userName: string;
    validFrom: Date;
    validTo: Date;
    createdBy: number;
  }): Promise<{ success: boolean; message: string; password?: string }> {
    try {
      // 获取门锁信息
      const lock = await this.getLockInfo(data.lockId);
      if (!lock) {
        return { success: false, message: '门锁不存在' };
      }

      // 生成6位数字密码
      const password = this.generateRandomPassword();

      // 调用厂商API创建密码
      const result = await this.createPasswordWithManufacturer({
        lockId: lock.lock_id,
        password,
        validFrom: data.validFrom,
        validTo: data.validTo,
        manufacturer: lock.manufacturer,
      });

      if (!result.success) {
        return { success: false, message: '密码创建失败' };
      }

      // 保存密码记录
      await db.query(
        `INSERT INTO lock_passwords (lock_id, password, password_type, user_id, user_name, valid_from, valid_to, status, created_by)
         VALUES (?, ?, 'temporary', ?, ?, ?, ?, 'active', ?)`,
        [data.lockId, password, data.userId, data.userName, data.validFrom, data.validTo, data.createdBy]
      );

      return {
        success: true,
        message: '密码生成成功',
        password,
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 生成永久密码
   */
  async generatePermanentPassword(data: {
    lockId: number;
    userId: number;
    userName: string;
    createdBy: number;
  }): Promise<{ success: boolean; message: string; password?: string }> {
    try {
      const lock = await this.getLockInfo(data.lockId);
      if (!lock) {
        return { success: false, message: '门锁不存在' };
      }

      const password = this.generateRandomPassword();

      const result = await this.createPasswordWithManufacturer({
        lockId: lock.lock_id,
        password,
        validFrom: new Date(),
        validTo: new Date('2099-12-31'),
        manufacturer: lock.manufacturer,
      });

      if (!result.success) {
        return { success: false, message: '密码创建失败' };
      }

      await db.query(
        `INSERT INTO lock_passwords (lock_id, password, password_type, user_id, user_name, valid_from, valid_to, status, created_by)
         VALUES (?, ?, 'permanent', ?, ?, NOW(), '2099-12-31', 'active', ?)`,
        [data.lockId, password, data.userId, data.userName, data.createdBy]
      );

      return {
        success: true,
        message: '密码生成成功',
        password,
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 删除密码
   */
  async deletePassword(passwordId: number): Promise<{ success: boolean; message: string }> {
    try {
      const passwordInfo = await db.query(
        'SELECT * FROM lock_passwords WHERE id = ?',
        [passwordId]
      );

      if (!passwordInfo[0]) {
        return { success: false, message: '密码不存在' };
      }

      const lock = await this.getLockInfo(passwordInfo[0].lock_id);
      if (!lock) {
        return { success: false, message: '门锁不存在' };
      }

      // 调用厂商API删除密码
      await this.deletePasswordWithManufacturer({
        lockId: lock.lock_id,
        password: passwordInfo[0].password,
        manufacturer: lock.manufacturer,
      });

      // 更新密码状态
      await db.query(
        'UPDATE lock_passwords SET status = "deleted" WHERE id = ?',
        [passwordId]
      );

      return { success: true, message: '密码删除成功' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 远程开锁
   */
  async remoteUnlock(data: {
    lockId: number;
    userId: number;
    userName: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      const lock = await this.getLockInfo(data.lockId);
      if (!lock) {
        return { success: false, message: '门锁不存在' };
      }

      if (lock.status !== 'online') {
        return { success: false, message: '门锁离线，无法远程开锁' };
      }

      // 调用厂商API远程开锁
      const result = await this.unlockWithManufacturer({
        lockId: lock.lock_id,
        manufacturer: lock.manufacturer,
      });

      // 记录开锁记录
      await this.recordUnlock({
        lockId: data.lockId,
        userId: data.userId,
        userName: data.userName,
        unlockType: 'remote',
        unlockMethod: 'app',
        status: result.success ? 'success' : 'failed',
        errorMessage: result.success ? undefined : result.message,
      });

      return result;
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 获取门锁列表
   */
  async getLockList(filters: {
    propertyId?: number;
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: LockInfo[]; total: number }> {
    const { propertyId, status, page = 1, pageSize = 20 } = filters;
    
    let whereClause = '1=1';
    const params: any[] = [];

    if (propertyId) {
      whereClause += ' AND property_id = ?';
      params.push(propertyId);
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    const offset = (page - 1) * pageSize;

    const [list, countResult] = await Promise.all([
      db.query(
        `SELECT * FROM smart_locks WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      ),
      db.query(
        `SELECT COUNT(*) as total FROM smart_locks WHERE ${whereClause}`,
        params
      ),
    ]);

    return {
      list,
      total: countResult[0].total,
    };
  }

  /**
   * 获取开锁记录
   */
  async getUnlockRecords(filters: {
    lockId?: number;
    userId?: number;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: UnlockRecord[]; total: number }> {
    const { lockId, userId, startDate, endDate, page = 1, pageSize = 20 } = filters;
    
    let whereClause = '1=1';
    const params: any[] = [];

    if (lockId) {
      whereClause += ' AND lock_id = ?';
      params.push(lockId);
    }

    if (userId) {
      whereClause += ' AND user_id = ?';
      params.push(userId);
    }

    if (startDate) {
      whereClause += ' AND unlock_time >= ?';
      params.push(startDate);
    }

    if (endDate) {
      whereClause += ' AND unlock_time <= ?';
      params.push(endDate);
    }

    const offset = (page - 1) * pageSize;

    const [list, countResult] = await Promise.all([
      db.query(
        `SELECT * FROM lock_records WHERE ${whereClause} ORDER BY unlock_time DESC LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      ),
      db.query(
        `SELECT COUNT(*) as total FROM lock_records WHERE ${whereClause}`,
        params
      ),
    ]);

    return {
      list,
      total: countResult[0].total,
    };
  }

  /**
   * 更新门锁状态
   */
  async updateLockStatus(lockId: number, status: string, batteryLevel?: number): Promise<void> {
    const updates: string[] = ['status = ?', 'last_online_at = NOW()'];
    const params: any[] = [status];

    if (batteryLevel !== undefined) {
      updates.push('battery_level = ?');
      params.push(batteryLevel);
    }

    await db.query(
      `UPDATE smart_locks SET ${updates.join(', ')} WHERE id = ?`,
      [...params, lockId]
    );
  }

  /**
   * 检查低电量门锁
   */
  async checkLowBatteryLocks(): Promise<LockInfo[]> {
    return await db.query(
      'SELECT * FROM smart_locks WHERE battery_level < 20 AND status = "online"'
    );
  }

  // ========== 私有方法 ==========

  /**
   * 获取门锁信息
   */
  private async getLockInfo(lockId: number): Promise<any> {
    const result = await db.query(
      'SELECT * FROM smart_locks WHERE id = ?',
      [lockId]
    );
    return result[0];
  }

  /**
   * 生成随机密码
   */
  private generateRandomPassword(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * 记录开锁记录
   */
  private async recordUnlock(data: {
    lockId: number;
    userId: number;
    userName: string;
    unlockType: string;
    unlockMethod: string;
    status: string;
    errorMessage?: string;
  }): Promise<void> {
    await db.query(
      `INSERT INTO lock_records (lock_id, user_id, user_name, unlock_type, unlock_method, unlock_time, status, error_message)
       VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)`,
      [
        data.lockId,
        data.userId,
        data.userName,
        data.unlockType,
        data.unlockMethod,
        data.status,
        data.errorMessage,
      ]
    );
  }

  /**
   * 生成API签名
   */
  private generateSignature(params: Record<string, any>): string {
    const sortedKeys = Object.keys(params).sort();
    const signString = sortedKeys.map(key => `${key}=${params[key]}`).join('&');
    return crypto
      .createHmac('sha256', this.appSecret)
      .update(signString)
      .digest('hex');
  }

  /**
   * 调用厂商API - 验证门锁
   */
  private async validateLockWithManufacturer(lockId: string, manufacturer: string): Promise<{
    success: boolean;
    batteryLevel?: number;
  }> {
    // 这里是示例代码，实际需要根据不同厂商的API文档实现
    try {
      const params = {
        app_id: this.appId,
        lock_id: lockId,
        timestamp: Date.now(),
      };
      const signature = this.generateSignature(params);

      const response = await axios.post(`${this.apiUrl}/lock/validate`, {
        ...params,
        signature,
      });

      return {
        success: response.data.code === 0,
        batteryLevel: response.data.data?.battery_level,
      };
    } catch (error) {
      return { success: false };
    }
  }

  /**
   * 调用厂商API - 创建密码
   */
  private async createPasswordWithManufacturer(data: {
    lockId: string;
    password: string;
    validFrom: Date;
    validTo: Date;
    manufacturer: string;
  }): Promise<{ success: boolean; message?: string }> {
    try {
      const params = {
        app_id: this.appId,
        lock_id: data.lockId,
        password: data.password,
        valid_from: Math.floor(data.validFrom.getTime() / 1000),
        valid_to: Math.floor(data.validTo.getTime() / 1000),
        timestamp: Date.now(),
      };
      const signature = this.generateSignature(params);

      const response = await axios.post(`${this.apiUrl}/password/create`, {
        ...params,
        signature,
      });

      return {
        success: response.data.code === 0,
        message: response.data.message,
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }

  /**
   * 调用厂商API - 删除密码
   */
  private async deletePasswordWithManufacturer(data: {
    lockId: string;
    password: string;
    manufacturer: string;
  }): Promise<{ success: boolean }> {
    try {
      const params = {
        app_id: this.appId,
        lock_id: data.lockId,
        password: data.password,
        timestamp: Date.now(),
      };
      const signature = this.generateSignature(params);

      const response = await axios.post(`${this.apiUrl}/password/delete`, {
        ...params,
        signature,
      });

      return { success: response.data.code === 0 };
    } catch (error) {
      return { success: false };
    }
  }

  /**
   * 调用厂商API - 远程开锁
   */
  private async unlockWithManufacturer(data: {
    lockId: string;
    manufacturer: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      const params = {
        app_id: this.appId,
        lock_id: data.lockId,
        timestamp: Date.now(),
      };
      const signature = this.generateSignature(params);

      const response = await axios.post(`${this.apiUrl}/lock/unlock`, {
        ...params,
        signature,
      });

      return {
        success: response.data.code === 0,
        message: response.data.message || '开锁成功',
      };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export default new SmartLockService();
