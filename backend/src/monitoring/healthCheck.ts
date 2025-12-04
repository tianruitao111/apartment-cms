import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { logger } from '../utils/logger';

// Health check endpoint
export const healthCheck = async (req: Request, res: Response) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  };

  res.status(200).json(health);
};

// Database health check
export const databaseHealthCheck = async (req: Request, res: Response) => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Database health check failed', { error });
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
};

// Detailed health check with metrics
export const detailedHealthCheck = async (req: Request, res: Response) => {
  try {
    const [dbStatus, metrics] = await Promise.all([
      // Database status
      prisma.$queryRaw`SELECT 1`,
      
      // System metrics
      Promise.resolve({
        memory: {
          used: process.memoryUsage().heapUsed,
          total: process.memoryUsage().heapTotal,
          external: process.memoryUsage().external
        },
        cpu: {
          user: process.cpuUsage().user,
          system: process.cpuUsage().system
        },
        uptime: process.uptime(),
        activeConnections: 0 // This would come from connection pool metrics
      })
    ]);

    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      metrics
    });
  } catch (error) {
    logger.error('Detailed health check failed', { error });
    res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: 'Health check failed'
    });
  }
};