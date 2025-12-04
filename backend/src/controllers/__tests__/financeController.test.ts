import request from 'supertest';
import app from '../../testApp';

describe('Finance Controller', () => {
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

  describe('GET /api/v1/finance/stats', () => {
    it('should return financial statistics', async () => {
      const response = await request(app)
        .get('/api/v1/finance/stats')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('income');
      expect(response.body.data).toHaveProperty('expense');
      expect(response.body.data).toHaveProperty('pending');
      expect(typeof response.body.data.income).toBe('number');
      expect(typeof response.body.data.expense).toBe('number');
      expect(typeof response.body.data.pending).toBe('number');
    });
  });

  describe('GET /api/v1/finance/bills', () => {
    it('should return list of bills', async () => {
      const response = await request(app)
        .get('/api/v1/finance/bills')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('bills');
      expect(Array.isArray(response.body.data.bills)).toBe(true);
    });
  });

  describe('POST /api/v1/finance/bills', () => {
    it('should create a new bill', async () => {
      const newBill = {
        contractId: 'test-contract-id',
        amount: 3500,
        dueDate: '2024-12-31',
        type: 'RENT',
        description: '测试账单'
      };

      const response = await request(app)
        .post('/api/v1/finance/bills')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newBill)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.amount).toBe(newBill.amount);
    });
  });
});