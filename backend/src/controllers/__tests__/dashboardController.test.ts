import request from 'supertest';
import app from '../../testApp';

describe('Dashboard Controller', () => {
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

  describe('GET /api/v1/dashboard/overview', () => {
    it('should return 200 and dashboard overview data', async () => {
      const response = await request(app)
        .get('/api/v1/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('totalProperties');
      expect(response.body.data).toHaveProperty('totalTenants');
      expect(response.body.data).toHaveProperty('totalContracts');
      expect(response.body.data).toHaveProperty('monthlyIncome');
      expect(response.body.data).toHaveProperty('vacancyRate');
      expect(response.body.data).toHaveProperty('recentActivities');
      
      expect(typeof response.body.data.totalProperties).toBe('number');
      expect(typeof response.body.data.totalTenants).toBe('number');
      expect(typeof response.body.data.totalContracts).toBe('number');
      expect(typeof response.body.data.monthlyIncome).toBe('number');
      expect(typeof response.body.data.vacancyRate).toBe('number');
      expect(Array.isArray(response.body.data.recentActivities)).toBe(true);
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/v1/dashboard/overview')
        .expect(401);
    });
  });

  describe('GET /api/v1/dashboard/stats', () => {
    it('should return 200 and dashboard statistics', async () => {
      const response = await request(app)
        .get('/api/v1/dashboard/stats')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('propertyStatus');
      expect(response.body.data).toHaveProperty('revenueTrend');
      expect(response.body.data).toHaveProperty('maintenanceStats');
      
      expect(Array.isArray(response.body.data.propertyStatus)).toBe(true);
      expect(Array.isArray(response.body.data.revenueTrend)).toBe(true);
      expect(typeof response.body.data.maintenanceStats).toBe('object');
    });
  });

  describe('GET /api/v1/dashboard/analytics', () => {
    it('should return 200 and analytics data', async () => {
      const response = await request(app)
        .get('/api/v1/dashboard/analytics')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('occupancyRates');
      expect(response.body.data).toHaveProperty('financialMetrics');
      expect(response.body.data).toHaveProperty('maintenanceMetrics');
      
      expect(Array.isArray(response.body.data.occupancyRates)).toBe(true);
      expect(typeof response.body.data.financialMetrics).toBe('object');
      expect(typeof response.body.data.maintenanceMetrics).toBe('object');
    });
  });
});