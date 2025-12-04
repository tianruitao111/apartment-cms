/**
 * 测试环境配置
 */

import dotenv from 'dotenv';

// 加载测试环境变量
dotenv.config({ path: '.env.test' });

// 设置测试超时时间
jest.setTimeout(10000);

// 全局测试前置操作
beforeAll(async () => {
  console.log('🧪 测试环境初始化...');
  // 可以在这里初始化测试数据库连接等
});

// 全局测试后置操作
afterAll(async () => {
  console.log('🧹 清理测试环境...');
  // 可以在这里关闭数据库连接等
});

// 每个测试前的操作
beforeEach(() => {
  // 可以在这里重置mock等
});

// 每个测试后的操作
afterEach(() => {
  // 可以在这里清理测试数据等
});
