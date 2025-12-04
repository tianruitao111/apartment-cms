import request from 'supertest';
import app from '../../testApp';

describe('Tenant Controller', () => {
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

  describe('GET /api/v1/tenants', () => {
    it('should return 200 and list of tenants', async () => {
      const response = await request(app)
        .get('/api/v1/tenants')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('tenants');
      expect(Array.isArray(response.body.data.tenants)).toBe(true);
    });
  });

  describe('POST /api/v1/tenants', () => {
    it('should create a new tenant', async () => {
      const newTenant = {
        name: '测试租客',
        phone: '13900139000',
        idCard: '110101199001011234',
        emergencyContact: '13900139001',
        emergencyRelation: '家人'
      };

      const response = await request(app)
        .post('/api/v1/tenants')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newTenant)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe(newTenant.name);
    });

    it('should return 400 for invalid tenant data', async () => {
      const invalidTenant = {
        name: '', // Empty name
        phone: 'invalid-phone'
      };

      await request(app)
        .post('/api/v1/tenants')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidTenant)
        .expect(400);
    });
  });
});