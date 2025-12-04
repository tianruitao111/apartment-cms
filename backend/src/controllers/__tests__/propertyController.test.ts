import request from 'supertest';
import app from '../../testApp';

describe('Property Controller', () => {
  let authToken: string;

  beforeAll(async () => {
    // Login to get token
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        phone: '13800138000',
        password: 'password'
      });
    
    authToken = response.body.data.token;
  });

  describe('GET /api/v1/properties', () => {
    it('should return 200 and list of properties', async () => {
      const response = await request(app)
        .get('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('properties');
      expect(Array.isArray(response.body.data.properties)).toBe(true);
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/v1/properties')
        .expect(401);
    });
  });

  describe('POST /api/v1/properties', () => {
    it('should create a new property', async () => {
      const newProperty = {
        community: '测试小区',
        unitNumber: '1-101',
        type: '两室一厅',
        area: 85.5,
        price: 3500,
        status: 'VACANT'
      };

      const response = await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newProperty)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.community).toBe(newProperty.community);
    });

    it('should return 400 for invalid property data', async () => {
      const invalidProperty = {
        community: '', // Empty community name
        unitNumber: '1-101'
      };

      await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidProperty)
        .expect(400);
    });
  });

  describe('GET /api/v1/properties/:id', () => {
    it('should return property by id', async () => {
      // First create a property to test retrieval
      const newProperty = {
        community: '测试小区',
        unitNumber: '1-102',
        type: '一室一厅',
        area: 65,
        price: 2800,
        status: 'VACANT'
      };

      const createResponse = await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newProperty);

      const propertyId = createResponse.body.data.id;

      const response = await request(app)
        .get(`/api/v1/properties/${propertyId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.id).toBe(propertyId);
      expect(response.body.data.community).toBe(newProperty.community);
    });

    it('should return 404 for non-existent property', async () => {
      await request(app)
        .get('/api/v1/properties/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});