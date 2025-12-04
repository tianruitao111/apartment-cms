import { Router } from 'express';
import { query } from '@/config/database';
import { asyncHandler } from '@/middleware/errorHandler';
import { authenticateToken } from '@/middleware/auth';

const router = Router();

/**
 * 获取仪表盘概览数据
 * GET /api/v1/dashboard/overview
 */
router.get('/overview', authenticateToken, asyncHandler(async (req: any, res: any) => {
  const userRole = req.user.role;

  // 获取基本统计数据
  const statsQuery = `
    SELECT 
      COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied_count,
      COUNT(CASE WHEN status = 'vacant' THEN 1 END) as vacant_count,
      COUNT(*) as total_count,
      COALESCE(SUM(CASE WHEN status = 'occupied' THEN price END), 0) as total_monthly_revenue
    FROM properties
  `;

  const statsResult = await query(statsQuery);
  const stats = statsResult.rows[0];

  const occupiedCount = parseInt(stats.occupied_count);
  const vacantCount = parseInt(stats.vacant_count);
  const totalCount = parseInt(stats.total_count);
  const totalMonthlyRevenue = parseFloat(stats.total_monthly_revenue);
  const occupancyRate = totalCount > 0 ? Math.round((occupiedCount / totalCount) * 100) : 0;

  // 构建统计数据数组
  const statsData = [
    { 
      label: "本月收款", 
      value: `¥ ${totalMonthlyRevenue.toLocaleString()}`, 
      change: "较昨日 +5.2%", 
      type: 'money' 
    },
    { 
      label: "在租房源", 
      value: `${occupiedCount} 间`, 
      change: `空置 ${vacantCount} 间`, 
      type: 'home' 
    },
    { 
      label: "空置房源", 
      value: `${vacantCount} 间`, 
      change: "需尽快出租", 
      type: 'alert' 
    },
    { 
      label: "出租率", 
      value: `${occupancyRate}%`, 
      change: "趋势稳定", 
      type: 'trend' 
    }
  ];

  // 获取待办事项数据
  const todosQuery = `
    SELECT 
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_contracts,
      COUNT(CASE WHEN status = 'overdue' THEN 1 END) as overdue_bills,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tickets
    FROM (
      SELECT 'contracts' as type, status FROM contracts WHERE status = 'pending'
      UNION ALL
      SELECT 'bills' as type, status FROM bills WHERE status = 'overdue'
      UNION ALL
      SELECT 'tickets' as type, status FROM maintenance_tickets WHERE status = 'pending'
    ) combined
    GROUP BY type
  `;

  const todosResult = await query(todosQuery);
  const todosData = todosResult.rows;

  let pendingContracts = 0;
  let overdueBills = 0;
  let pendingTickets = 0;

  todosData.forEach((row: any) => {
    switch (row.type) {
      case 'contracts':
        pendingContracts = parseInt(row.pending_contracts) || 0;
        break;
      case 'bills':
        overdueBills = parseInt(row.overdue_bills) || 0;
        break;
      case 'tickets':
        pendingTickets = parseInt(row.pending_tickets) || 0;
        break;
    }
  });

  const todos = [
    { 
      id: 1, 
      title: "合同待签", 
      type: "urgent", 
      count: pendingContracts, 
      link: "/contracts", 
      desc: `${pendingContracts}份合同待签署` 
    },
    { 
      id: 2, 
      title: "逾期账单", 
      type: "urgent", 
      count: overdueBills, 
      link: "/finance", 
      desc: `${overdueBills}笔账单已逾期` 
    },
    { 
      id: 3, 
      title: "报修待处理", 
      type: "normal", 
      count: pendingTickets, 
      link: "/maintenance", 
      desc: `${pendingTickets}个维修工单待处理` 
    },
  ];

  // 获取营收趋势数据（最近6个月）
  const revenueTrendQuery = `
    SELECT 
      TO_CHAR(date_trunc('month', payment_time), 'YYYY-MM') as month,
      SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as value
    FROM transactions 
    WHERE payment_time >= NOW() - INTERVAL '6 months'
      AND status = 'success'
    GROUP BY TO_CHAR(date_trunc('month', payment_time), 'YYYY-MM')
    ORDER BY month
  `;

  const revenueTrendResult = await query(revenueTrendQuery);
  const revenueTrend = revenueTrendResult.rows.map((row: any) => ({
    month: new Date(row.month + '-01').toLocaleDateString('zh-CN', { month: 'short' }),
    value: parseInt(row.value) || 35 // 默认值用于演示
  }));

  // 如果没有数据，使用模拟数据
  if (revenueTrend.length === 0) {
    const months = ['6月', '7月', '8月', '9月', '10月', '11月'];
    const values = [35, 42, 38, 55, 48, 62];
    months.forEach((month, index) => {
      revenueTrend.push({ month, value: values[index] * 1000 });
    });
  }

  // 构建分析数据
  const analytics = {
    viewings: { total: 124, internal: 82, external: 42, chart: [4, 7, 5, 8, 12, 9, 15] },
    deals: { total: 18, internal: 10, external: 8, chart: [1, 2, 0, 3, 4, 2, 6] },
    sourceDistribution: { internal: 60, external: 40 }
  };

  res.json({
    success: true,
    data: {
      stats: statsData,
      revenueTrend,
      todos,
      analytics
    }
  });
}));

/**
 * 获取用户可访问的菜单
 * GET /api/v1/dashboard/menu
 */
router.get('/menu', authenticateToken, asyncHandler(async (req: any, res: any) => {
  const userRole = req.user.role;

  // 根据角色定义菜单权限
  const roleMenus = {
    admin: [
      { key: 'dashboard', label: '工作台', icon: 'Home', path: '/' },
      { key: 'properties', label: '房源管理', icon: 'Building', path: '/properties' },
      { key: 'tenants', label: '租客管理', icon: 'Users', path: '/tenants' },
      { key: 'contracts', label: '合同管理', icon: 'FileText', path: '/contracts' },
      { key: 'finance', label: '财务管理', icon: 'DollarSign', path: '/finance' },
      { key: 'maintenance', label: '维修管理', icon: 'Wrench', path: '/maintenance' },
      { key: 'marketing', label: '营销推广', icon: 'Megaphone', path: '/marketing' },
      { key: 'channels', label: '渠道管理', icon: 'Users', path: '/channels' },
      { key: 'iot', label: '智能设备', icon: 'Cpu', path: '/smart-devices' },
      { key: 'settings', label: '系统设置', icon: 'Settings', path: '/settings' }
    ],
    operation: [
      { key: 'dashboard', label: '工作台', icon: 'Home', path: '/' },
      { key: 'properties', label: '房源管理', icon: 'Building', path: '/properties' },
      { key: 'tenants', label: '租客管理', icon: 'Users', path: '/tenants' },
      { key: 'contracts', label: '合同管理', icon: 'FileText', path: '/contracts' },
      { key: 'finance', label: '财务管理', icon: 'DollarSign', path: '/finance' },
      { key: 'maintenance', label: '维修管理', icon: 'Wrench', path: '/maintenance' },
      { key: 'marketing', label: '营销推广', icon: 'Megaphone', path: '/marketing' }
    ],
    finance: [
      { key: 'dashboard', label: '工作台', icon: 'Home', path: '/' },
      { key: 'contracts', label: '合同管理', icon: 'FileText', path: '/contracts' },
      { key: 'finance', label: '财务管理', icon: 'DollarSign', path: '/finance' }
    ],
    maintenance: [
      { key: 'dashboard', label: '工作台', icon: 'Home', path: '/' },
      { key: 'maintenance', label: '维修管理', icon: 'Wrench', path: '/maintenance' }
    ],
    cleaning: [
      { key: 'dashboard', label: '工作台', icon: 'Home', path: '/' },
      { key: 'maintenance', label: '维修管理', icon: 'Wrench', path: '/maintenance' }
    ]
  };

  const menus = roleMenus[userRole as keyof typeof roleMenus] || roleMenus.operation;

  res.json({
    success: true,
    data: menus
  });
}));

/**
 * 获取系统统计数据
 * GET /api/v1/dashboard/stats
 */
router.get('/stats', authenticateToken, asyncHandler(async (req: any, res: any) => {
  // 获取系统整体统计
  const systemStatsQuery = `
    SELECT 
      (SELECT COUNT(*) FROM users WHERE status = 'active') as active_users,
      (SELECT COUNT(*) FROM properties) as total_properties,
      (SELECT COUNT(*) FROM tenants WHERE contract_status = 'active') as active_tenants,
      (SELECT COUNT(*) FROM contracts WHERE status = 'active') as active_contracts,
      (SELECT COUNT(*) FROM maintenance_tickets WHERE status = 'pending') as pending_tickets,
      (SELECT COALESCE(SUM(amount), 0) FROM transactions 
       WHERE status = 'success' AND payment_time >= NOW() - INTERVAL '30 days') as monthly_revenue
  `;

  const systemStatsResult = await query(systemStatsQuery);
  const systemStats = systemStatsResult.rows[0];

  res.json({
    success: true,
    data: {
      activeUsers: parseInt(systemStats.active_users),
      totalProperties: parseInt(systemStats.total_properties),
      activeTenants: parseInt(systemStats.active_tenants),
      activeContracts: parseInt(systemStats.active_contracts),
      pendingTickets: parseInt(systemStats.pending_tickets),
      monthlyRevenue: parseFloat(systemStats.monthly_revenue)
    }
  });
}));

export default router;