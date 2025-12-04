import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

import { errorHandler } from '@/middleware/errorHandler';
import { requestLogger } from '@/middleware/requestLogger';
import { rateLimitMiddleware, loginRateLimit, registerRateLimit, changePasswordRateLimit, uploadRateLimit } from '@/middleware/rateLimiter';
// import { connectDatabase } from '@/config/database';
import { connectRedis } from '@/config/redis';
import { cache } from '@/middleware/cache';
import { activityLogger } from '@/middleware/activityLogger';
import { sqlInjectionProtection, xssProtection, apiSignatureVerification, sensitiveOperationLogger, corsSecurityConfig } from '@/middleware/security';

// 监控相关导入
import { metricsMiddleware, metricsEndpoint } from '@/monitoring/metrics';
import { healthCheck, databaseHealthCheck, detailedHealthCheck } from '@/monitoring/healthCheck';
import { AlertManager, alertFunctions } from '@/monitoring/alerting';

// 路由导入
import authRoutes from '@/routes/auth';
import userRoutes from '@/routes/users';
import propertyRoutes from '@/routes/propertyRoutes';
import tenantRoutes from '@/routes/tenantRoutes';
import contractRoutes from '@/routes/contractRoutes';
import financeRoutes from '@/routes/financeRoutes';
import dashboardRoutes from '@/routes/dashboard';
import dataManagementRoutes from '@/routes/dataManagementRoutes';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = 3007;

// 创建必要的目录
const createDirectories = () => {
  const dirs = ['uploads', 'uploads/properties', 'uploads/tenants', 'uploads/contracts', 'logs'];
  dirs.forEach(dir => {
    const fullPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// CORS配置
app.use(cors(corsSecurityConfig));

// 请求解析中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 日志中间件
app.use(morgan('combined'));
app.use(requestLogger);

// 安全防护中间件
app.use(sqlInjectionProtection);
app.use(xssProtection);
app.use(apiSignatureVerification);

// 速率限制
app.use(rateLimitMiddleware);

// 静态文件服务
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// 应用metrics中间件
app.use(metricsMiddleware);

// 健康检查端点
app.get('/health', healthCheck);
app.get('/health/database', databaseHealthCheck);
app.get('/health/detailed', detailedHealthCheck);

// Metrics端点（用于Prometheus抓取）
app.get('/metrics', metricsEndpoint);

// API路由
const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// 应用活动日志中间件到所有API路由
app.use(`${API_PREFIX}`, activityLogger());

// 应用敏感操作日志中间件到所有API路由
app.use(`${API_PREFIX}`, sensitiveOperationLogger);

// 应用缓存中间件到所有API路由
app.use(`${API_PREFIX}`, cache({
  ttl: 300, // 5分钟缓存
  excludePaths: ['/auth/*', '/upload/*', '/payment/*', '/subscription/*'], // 排除认证、上传、支付和订阅路由
  excludeMethods: ['POST', 'PUT', 'DELETE', 'PATCH'] // 排除写操作
}));

// 导入新路由
import subscriptionRoutes from './routes/subscriptionRoutes';
import paymentRoutes from './routes/paymentRoutes';

// 认证路由 - 应用特定速率限制
app.use(`${API_PREFIX}/auth`, authRoutes);

// 用户路由
app.use(`${API_PREFIX}/users`, userRoutes);

// 物业路由
app.use(`${API_PREFIX}/properties`, propertyRoutes);

// 租客路由
app.use(`${API_PREFIX}/tenants`, tenantRoutes);

// 合同路由
app.use(`${API_PREFIX}/contracts`, contractRoutes);

// 财务路由
app.use(`${API_PREFIX}/finance`, financeRoutes);

// 仪表盘路由
app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);

// 数据管理路由
app.use(`${API_PREFIX}/data`, dataManagementRoutes);

// 订阅路由
app.use(`${API_PREFIX}/subscription`, subscriptionRoutes);

// 支付路由
app.use(`${API_PREFIX}/payment`, paymentRoutes);

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在',
    path: req.originalUrl,
    method: req.method
  });
});

// 错误处理中间件
app.use(errorHandler);

// 启动服务器
const startServer = async () => {
  try {
    // 创建必要的目录
    createDirectories();
    
    // 连接Redis
    await connectRedis();
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`🚀 服务器启动成功`);
      console.log(`📍 地址: http://localhost:${PORT}`);
      console.log(`🔗 API文档: http://localhost:${PORT}${API_PREFIX}`);
      console.log(`🌍 环境: ${process.env.NODE_ENV}`);
      console.log(`⏰ 启动时间: ${new Date().toLocaleString()}`);
    });
  } catch (error) {
    console.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
};

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('👋 收到SIGTERM信号，正在关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('👋 收到SIGINT信号，正在关闭服务器...');
  process.exit(0);
});

// 未捕获的异常处理
process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获的异常:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ 未处理的Promise拒绝:', reason);
  console.error('Promise:', promise);
  process.exit(1);
});

// 导入定时任务服务
import { scheduledTaskService } from './services/scheduledTaskService';

// 启动应用
startServer();

// 初始化定时任务
scheduledTaskService.initScheduledTasks();

export default app;