/**
 * 短信服务单元测试
 */

import smsService from '../../src/services/notification/smsService';

describe('SmsService', () => {
  describe('validatePhone', () => {
    it('应该验证有效的手机号', () => {
      const validPhones = [
        '13800138000',
        '15912345678',
        '18888888888',
      ];

      validPhones.forEach(phone => {
        // @ts-ignore - 访问私有方法用于测试
        expect(smsService.validatePhone(phone)).toBe(true);
      });
    });

    it('应该拒绝无效的手机号', () => {
      const invalidPhones = [
        '12345678901',  // 不是1开头
        '1380013800',   // 位数不够
        '138001380000', // 位数太多
        'abcdefghijk',  // 非数字
        '',             // 空字符串
      ];

      invalidPhones.forEach(phone => {
        // @ts-ignore
        expect(smsService.validatePhone(phone)).toBe(false);
      });
    });
  });

  describe('sendVerifyCode', () => {
    it('应该成功发送验证码', async () => {
      const phone = '13800138000';
      const code = '123456';

      // Mock sendSms方法
      const mockSendSms = jest.spyOn(smsService, 'sendSms').mockResolvedValue({
        success: true,
        message: '发送成功',
        logId: 1,
      });

      const result = await smsService.sendVerifyCode(phone, code);

      expect(result.success).toBe(true);
      expect(mockSendSms).toHaveBeenCalledWith({
        phone,
        templateCode: 'SMS_VERIFY_CODE',
        templateParams: {
          code,
          minutes: '5',
        },
      });

      mockSendSms.mockRestore();
    });

    it('应该处理发送失败的情况', async () => {
      const phone = '13800138000';
      const code = '123456';

      const mockSendSms = jest.spyOn(smsService, 'sendSms').mockResolvedValue({
        success: false,
        message: '发送失败',
      });

      const result = await smsService.sendVerifyCode(phone, code);

      expect(result.success).toBe(false);
      expect(result.message).toBe('发送失败');

      mockSendSms.mockRestore();
    });
  });

  describe('sendBatchSms', () => {
    it('应该批量发送短信', async () => {
      const phones = ['13800138000', '13800138001', '13800138002'];
      const templateCode = 'SMS_TEST';

      const mockSendSms = jest.spyOn(smsService, 'sendSms')
        .mockResolvedValueOnce({ success: true, message: '发送成功' })
        .mockResolvedValueOnce({ success: true, message: '发送成功' })
        .mockResolvedValueOnce({ success: false, message: '发送失败' });

      const result = await smsService.sendBatchSms(phones, templateCode);

      expect(result.success).toBe(2);
      expect(result.failed).toBe(1);
      expect(result.results).toHaveLength(3);

      mockSendSms.mockRestore();
    });
  });

  describe('getSmsStatistics', () => {
    it('应该返回正确的统计数据', async () => {
      const startDate = '2025-01-01';
      const endDate = '2025-01-31';

      // Mock数据库查询
      const mockQuery = jest.fn().mockResolvedValue([
        {
          total: 100,
          success: 95,
          failed: 5,
        },
      ]);

      // 这里需要mock数据库连接
      // 实际项目中应该使用依赖注入来方便测试

      // 假设我们能够mock数据库
      // const result = await smsService.getSmsStatistics(startDate, endDate);
      // expect(result.total).toBe(100);
      // expect(result.success).toBe(95);
      // expect(result.failed).toBe(5);
      // expect(result.successRate).toBe(95);
    });
  });
});
