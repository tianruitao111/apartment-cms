import request from 'supertest';
import app from '../../testApp';

describe('Contract Controller', () => {
  let authToken: string;
  let propertyId: string;
  let tenantId: string;

  beforeAll(async () => {
    // Login
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        phone: '13800138000',
        password: 'password'
      });
    
    authToken = loginResponse.body.data.token;

    // Create a property for testing
    const propertyResponse = await request(app)
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        community: '测试小区',
        unitNumber: '1-201',
        type: '两室一厅',
        area: 85.5,
        price: 3500,
        status: 'VACANT'
      });

    propertyId = propertyResponse.body.data.id;

    // Create a tenant for testing
    const tenantResponse = await request(app)
      .post('/api/v1/tenants')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: '测试租客',
        phone: '13900139000',
        idCard: '110101199001011234'
      });

    tenantId = tenantResponse.body.data.id;
  });

  describe('POST /api/v1/contracts', () => {
    it('should create a new contract', async () => {
      const newContract = {
        propertyId,
        tenantId,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        rentAmount: 3500,
        depositAmount: 7000,
        paymentDay: 5
      };

      const response = await request(app)
        .post('/api/v1/contracts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newContract)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.propertyId).toBe(propertyId);
      expect(response.body.data.tenantId).toBe(tenantId);
    });

    it('should return 400 for invalid contract data', async () => {
      const invalidContract = {
        propertyId: 'invalid-id',
        tenantId: 'invalid-id',
        startDate: 'invalid-date'
      };

      await request(app)
        .post('/api/v1/contracts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidContract)
        .expect(400);
    });
  });

  describe('GET /api/v1/contracts', () => {
    it('should return list of contracts', async () => {
      const response = await request(app)
        .get('/api/v1/contracts')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('contracts');
      expect(Array.isArray(response.body.data.contracts)).toBe(true);
    });
  });
});