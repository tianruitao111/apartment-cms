import request from 'supertest';
import app from '../../testApp';

describe('Maintenance Controller', () => {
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

  describe('GET /api/v1/maintenance/tickets', () => {
    it('should return 200 and list of maintenance tickets', async () => {
      const response = await request(app)
        .get('/api/v1/maintenance/tickets')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('tickets');
      expect(Array.isArray(response.body.data.tickets)).toBe(true);
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/v1/maintenance/tickets')
        .expect(401);
    });
  });

  describe('POST /api/v1/maintenance/tickets', () => {
    it('should create a new maintenance ticket', async () => {
      const newTicket = {
        title: '测试维修工单',
        description: '测试描述',
        priority: 'MEDIUM',
        propertyId: '1',
        tenantId: '1'
      };

      const response = await request(app)
        .post('/api/v1/maintenance/tickets')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newTicket)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.title).toBe(newTicket.title);
    });

    it('should return 400 for invalid ticket data', async () => {
      const invalidTicket = {
        title: '', // Empty title
        description: '测试描述'
      };

      await request(app)
        .post('/api/v1/maintenance/tickets')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidTicket)
        .expect(400);
    });
  });

  describe('GET /api/v1/maintenance/staff', () => {
    it('should return 200 and list of maintenance staff', async () => {
      const response = await request(app)
        .get('/api/v1/maintenance/staff')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('staff');
      expect(Array.isArray(response.body.data.staff)).toBe(true);
    });
  });
});