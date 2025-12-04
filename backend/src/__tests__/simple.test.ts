// 简单的测试文件，用于验证Jest配置
import request from 'supertest';

// 创建一个简单的Express应用进行测试
const express = require('express');
const app = express();

app.use(express.json());

// 添加一个简单的测试路由
app.get('/test', (req: any, res: any) => {
  res.status(200).json({ message: 'Test successful' });
});

describe('Simple Test', () => {
  it('should pass a basic test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should test the simple express route', async () => {
    const response = await request(app)
      .get('/test')
      .expect(200);
    
    expect(response.body.message).toBe('Test successful');
  });
});