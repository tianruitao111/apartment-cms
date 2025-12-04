import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { OperationalError } from '../middleware/errorHandler';
import { CacheManager, CACHE_KEYS } from '../utils/cache';

// Get dashboard overview with caching
export const getDashboardOverview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const merchantId = req.merchant?.id;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const cacheKey = CacheManager.generateApiKey('dashboard', { merchantId });
    const cache = CacheManager.getInstance();
    
    // Try to get from cache first
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return res.status(200).json({
        status: 'success',
        data: cachedData,
        source: 'cache'
      });
    }

    // If not in cache, fetch from database
    const [properties, bills, contracts, tickets] = await Promise.all([
      prisma.property.count({ where: { merchantId } }),
      prisma.bill.count({ 
        where: { 
          contract: { property: { merchantId } } 
        } 
      }),
      prisma.contract.count({ 
        where: { 
          property: { merchantId },
          status: 'ACTIVE'
        } 
      }),
      prisma.maintenanceTicket.count({ 
        where: { 
          property: { merchantId },
          status: { not: 'COMPLETED' }
        } 
      })
    ]);

    // Get financial stats
    const financialStats = await prisma.bill.aggregate({
      where: {
        contract: { property: { merchantId } },
        status: 'PAID'
      },
      _sum: {
        amount: true
      }
    });

    const dashboardData = {
      stats: {
        totalProperties: properties,
        totalBills: bills,
        activeContracts: contracts,
        pendingTickets: tickets
      },
      financial: {
        totalRevenue: financialStats._sum.amount || 0
      }
    };

    // Cache the result for 5 minutes
    cache.set(cacheKey, dashboardData, 300);

    res.status(200).json({
      status: 'success',
      data: dashboardData,
      source: 'database'
    });
  } catch (err: any) {
    next(err);
  }
};

// Get property statistics with caching
export const getPropertyStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const merchantId = req.merchant?.id;

    if (!merchantId) {
      throw new OperationalError(401, 'Merchant not found');
    }

    const cacheKey = CacheManager.generateApiKey('property_stats', { merchantId });
    const cache = CacheManager.getInstance();
    
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      return res.status(200).json({
        status: 'success',
        data: cachedData,
        source: 'cache'
      });
    }

    const [statusCounts, typeStats] = await Promise.all([
      prisma.property.groupBy({
        by: ['status'],
        where: { merchantId },
        _count: {
          id: true
        }
      }),
      prisma.property.groupBy({
        by: ['type'],
        where: { merchantId },
        _avg: {
          price: true,
          buildingArea: true,
          usableArea: true
        },
        _count: {
          id: true
        }
      })
    ]);

    const statsData = {
      statusDistribution: statusCounts,
      typeAnalytics: typeStats
    };

    // Cache for 10 minutes
    cache.set(cacheKey, statsData, 600);

    res.status(200).json({
      status: 'success',
      data: statsData,
      source: 'database'
    });
  } catch (err: any) {
    next(err);
  }
};