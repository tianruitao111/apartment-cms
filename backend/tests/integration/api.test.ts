/**
 * API集成测试
 */

import request from 'supertest';
import app from '../../src/app';

describe('API Integration Tests', () => {
  let authToken: string;
  let userId: number;

  // 测试用户注册
  describe('POST /api/auth/register', () => {
    it('应该成功注册新用户', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          password: 'Test123456',
          email: 'test@example.com',
          phone: '13800138000',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('userId');
      userId = response.body.data.userId;
    });

    it('应该拒绝重复的用户名', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          password: 'Test123456',
          email: 'test2@example.com',
          phone: '13800138001',
        })
        .expect(400);
    });

    it('应该验证必填字段', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser2',
          // 缺少password
        })
        .expect(400);
    });
  });

  // 测试用户登录
  describe('POST /api/auth/login', () => {
    it('应该成功登录', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'Test123456',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      authToken = response.body.data.token;
    });

    it('应该拒绝错误的密码', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          username: 'testuser',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('应该拒绝不存在的用户', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          username: 'nonexistentuser',
          password: 'Test123456',
        })
        .expect(401);
    });
  });

  // 测试获取用户信息
  describe('GET /api/user/profile', () => {
    it('应该返回当前用户信息', async () => {
      const response = await request(app)
        .get('/api/user/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('username', 'testuser');
    });

    it('应该拒绝未认证的请求', async () => {
      await request(app)
        .get('/api/user/profile')
        .expect(401);
    });

    it('应该拒绝无效的token', async () => {
      await request(app)
        .get('/api/user/profile')
        .set('Authorization', 'Bearer invalid_token')
        .expect(401);
    });
  });

  // 测试房源管理
  describe('Property Management', () => {
    let propertyId: number;

    it('应该成功创建房源', async () => {
      const response = await request(app)
        .post('/api/property')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '测试房源',
          address: '测试地址',
          area: 50,
          rent: 2000,
          type: 'apartment',
          status: 'available',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('propertyId');
      propertyId = response.body.data.propertyId;
    });

    it('应该获取房源列表', async () => {
      const response = await request(app)
        .get('/api/property/list')
        .query({ page: 1, pageSize: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('list');
      expect(response.body.data).toHaveProperty('total');
    });

    it('应该获取房源详情', async () => {
      const response = await request(app)
        .get(`/api/property/${propertyId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', '测试房源');
    });

    it('应该更新房源信息', async () => {
      const response = await request(app)
        .put(`/api/property/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '更新后的房源',
          rent: 2500,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('应该删除房源', async () => {
      const response = await request(app)
        .delete(`/api/property/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  // 测试支付流程
  describe('Payment Flow', () => {
    it('应该创建支付订单', async () => {
      const response = await request(app)
        .post('/api/payment/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 2000,
          type: 'rent',
          paymentMethod: 'wechat',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('orderId');
    });

    it('应该查询支付状态', async () => {
      // 假设orderId为1
      const response = await request(app)
        .get('/api/payment/status/1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('status');
    });
  });

  // 测试短信发送
  describe('SMS Service', () => {
    it('应该发送验证码', async () => {
      const response = await request(app)
        .post('/api/sms/verify-code')
        .send({
          phone: '13800138000',
          code: '123456',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('应该查询发送记录', async () => {
      const response = await request(app)
        .get('/api/sms/logs')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, pageSize: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('list');
    });
  });

  // 清理测试数据
  afterAll(async () => {
    // 删除测试用户
    // await deleteTestUser(userId);
  });
});
