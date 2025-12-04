import request from 'supertest';
import app from '../../testApp';

describe('Auth Controller', () => {
  describe('POST /api/v1/auth/login', () => {
    it('should return 200 and a token for valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          phone: '13800138000',
          password: 'password'
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.message).toBe('Login successful');
      expect(response.body.data).toHaveProperty('employee');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.employee).toHaveProperty('id');
      expect(response.body.data.employee).toHaveProperty('name');
      expect(response.body.data.employee).toHaveProperty('role');
    });

    it('should return 400 if phone or password is missing', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          phone: '13800138000'
          // password is missing
        })
        .expect(400);

      expect(response.body.status).toBe('fail');
      expect(response.body.message).toBe('Phone and password are required');
    });

    it('should return 401 for invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          phone: '13800138000',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body.status).toBe('fail');
      expect(response.body.message).toBe('Invalid phone or password');
    });
  });
});
