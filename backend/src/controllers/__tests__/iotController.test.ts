import request from 'supertest';
import app from '../../testApp';

describe('IoT Controller', () => {
  let authToken: string;

  beforeAll(async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        phone: '13800138000',
        password: 'password'
      });
    
    authToken = response.body.data.token;
  });

  describe('GET /api/v1/iot/devices', () => {
    it('should return 200 and list of IoT devices', async () => {
      const response = await request(app)
        .get('/api/v1/iot/devices')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('devices');
      expect(Array.isArray(response.body.data.devices)).toBe(true);
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/v1/iot/devices')
        .expect(401);
    });
  });

  describe('POST /api/v1/iot/devices/:deviceId/password', () => {
    it('should generate password for IoT device', async () => {
      const passwordData = {
        duration: 24 // 24小时有效期
      };

      const response = await request(app)
        .post('/api/v1/iot/devices/1/password')
        .set('Authorization', `Bearer ${authToken}`)
        .send(passwordData)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('password');
      expect(response.body.data).toHaveProperty('expiresAt');
    });
  });

  describe('POST /api/v1/iot/devices/:deviceId/control', () => {
    it('should send remote control command', async () => {
      const command = {
        action: 'LOCK',
        value: true
      };

      const response = await request(app)
        .post('/api/v1/iot/devices/1/control')
        .set('Authorization', `Bearer ${authToken}`)
        .send(command)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.message).toBe('Command sent successfully');
    });
  });

  describe('GET /api/v1/iot/devices/:deviceId/meter', () => {
    it('should read meter data', async () => {
      const response = await request(app)
        .get('/api/v1/iot/devices/1/meter')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('reading');
      expect(response.body.data).toHaveProperty('unit');
    });
  });

  describe('GET /api/v1/iot/devices/:deviceId/logs', () => {
    it('should return device logs', async () => {
      const response = await request(app)
        .get('/api/v1/iot/devices/1/logs')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('logs');
      expect(Array.isArray(response.body.data.logs)).toBe(true);
    });
  });
});