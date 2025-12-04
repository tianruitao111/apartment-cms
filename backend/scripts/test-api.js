const request = require('supertest');
const app = require('../dist/app').default;

async function testApi() {
  console.log('🔍 Testing API endpoints...\n');
  
  try {
    // 测试认证API
    console.log('1. Testing authentication...');
    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        phone: '13800138000',
        password: 'password'
      });
    
    if (authResponse.status === 200) {
      console.log('✅ Authentication test passed');
      const token = authResponse.body.data.token;
      
      // 测试房源管理API
      console.log('2. Testing property management...');
      const propertiesResponse = await request(app)
        .get('/api/v1/properties')
        .set('Authorization', `Bearer ${token}`);
      
      if (propertiesResponse.status === 200) {
        console.log('✅ Property management test passed');
      } else {
        console.log('❌ Property management test failed:', propertiesResponse.status);
      }
      
      // 测试租客管理API
      console.log('3. Testing tenant management...');
      const tenantsResponse = await request(app)
        .get('/api/v1/tenants')
        .set('Authorization', `Bearer ${token}`);
      
      if (tenantsResponse.status === 200) {
        console.log('✅ Tenant management test passed');
      } else {
        console.log('❌ Tenant management test failed:', tenantsResponse.status);
      }
      
      // 测试财务管理API
      console.log('4. Testing finance management...');
      const financeResponse = await request(app)
        .get('/api/v1/finance/summary')
        .set('Authorization', `Bearer ${token}`);
      
      if (financeResponse.status === 200) {
        console.log('✅ Finance management test passed');
      } else {
        console.log('❌ Finance management test failed:', financeResponse.status);
      }
      
      // 测试仪表板API
      console.log('5. Testing dashboard...');
      const dashboardResponse = await request(app)
        .get('/api/v1/dashboard/overview')
        .set('Authorization', `Bearer ${token}`);
      
      if (dashboardResponse.status === 200) {
        console.log('✅ Dashboard test passed');
      } else {
        console.log('❌ Dashboard test failed:', dashboardResponse.status);
      }
      
      console.log('\n🎉 API testing completed!');
      
    } else {
      console.log('❌ Authentication test failed:', authResponse.status);
      console.log('Response:', authResponse.body);
    }
    
  } catch (error) {
    console.error('❌ API test error:', error.message);
  }
}

// 检查是否可以直接运行
if (require.main === module) {
  testApi();
}

module.exports = testApi;