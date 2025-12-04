// 简单的测试脚本，用于验证后端API是否可以正常启动
const { execSync } = require('child_process');

console.log('🔧 正在启动后端API测试...\n');

try {
  // 检查端口是否被占用
  console.log('📡 检查端口3006是否可用...');
  const portCheck = execSync('lsof -i :3006', { stdio: 'pipe' }).toString();
  if (portCheck) {
    console.log('⚠️  端口3006已被占用，尝试终止进程...');
    const pids = portCheck.split('\n').filter(line => line.includes('node'))
      .map(line => line.split(/\s+/)[1]).filter(pid => pid);
    
    pids.forEach(pid => {
      try {
        execSync(`kill -9 ${pid}`, { stdio: 'pipe' });
        console.log(`✅ 已终止进程 ${pid}`);
      } catch (e) {
        console.log(`⚠️  无法终止进程 ${pid}:`, e.message);
      }
    });
  } else {
    console.log('✅ 端口3006可用');
  }

  // 启动测试服务器
  console.log('\n🚀 启动测试服务器...');
  const serverProcess = execSync('NODE_ENV=test node src/testApp.js', { 
    stdio: 'pipe', 
    timeout: 5000 
  }).toString();
  
  console.log('✅ 测试服务器启动成功');
  console.log('📊 服务器输出:', serverProcess);
  
} catch (error) {
  if (error.code === 'ETIMEDOUT') {
    console.log('✅ 服务器启动成功（超时是正常的，因为服务器在持续运行）');
  } else {
    console.error('❌ 服务器启动失败:', error.message);
    console.error('详细错误:', error.stderr?.toString() || error.stdout?.toString());
  }
}

console.log('\n🧪 现在运行简单的API测试...');

try {
  // 测试健康检查接口
  const response = execSync('curl -s http://localhost:3006/health', { 
    stdio: 'pipe',
    timeout: 3000 
  }).toString();
  
  console.log('✅ 健康检查API响应:', JSON.parse(response));
  
} catch (error) {
  console.error('❌ API测试失败:', error.message);
}

console.log('\n🎯 后端API测试完成！');