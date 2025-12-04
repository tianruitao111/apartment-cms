
import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, ClipboardList, Share2, User, LogOut, Key, Wallet, Wrench, Users, TrendingUp, Building2, DollarSign, Search, LayoutDashboard, Building, PieChart } from 'lucide-react';

export const MobileLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getAppMode = () => {
    if (location.pathname.includes('/mobile/tenant')) return 'tenant';
    if (location.pathname.includes('/mobile/sales')) return 'sales';
    if (location.pathname.includes('/mobile/channel')) return 'channel';
    if (location.pathname.includes('/mobile/employee')) return 'employee';
    if (location.pathname.includes('/mobile/admin')) return 'admin';
    return 'landing';
  };

  const mode = getAppMode();

  // Define navigation items for each persona
  const navConfigs = {
    tenant: [
      { id: 'home', label: '首页', icon: Home, path: '/mobile/tenant/home' },
      { id: 'services', label: '服务', icon: Wrench, path: '/mobile/tenant/services' },
      { id: 'wallet', label: '钱包', icon: Wallet, path: '/mobile/tenant/wallet' }, // Reusing/Aliasing finance
      { id: 'profile', label: '我的', icon: User, path: '/mobile/tenant/profile' },
    ],
    employee: [
      { id: 'home', label: '工作台', icon: Home, path: '/mobile/employee/home' },
      { id: 'tasks', label: '任务', icon: ClipboardList, path: '/mobile/employee/tasks' },
      { id: 'marketing', label: '推广', icon: Share2, path: '/mobile/employee/marketing' },
      { id: 'profile', label: '我的', icon: User, path: '/mobile/employee/profile' },
    ],
    sales: [
      { id: 'home', label: '仪表盘', icon: TrendingUp, path: '/mobile/sales/home' },
      { id: 'leads', label: '客源', icon: Users, path: '/mobile/sales/leads' },
      { id: 'follow-up', label: '跟进', icon: ClipboardList, path: '/mobile/sales/follow-up' },
      { id: 'profile', label: '我的', icon: User, path: '/mobile/sales/profile' },
    ],
    channel: [
      { id: 'home', label: '首页', icon: Home, path: '/mobile/channel/home' },
      { id: 'market', label: '房源市集', icon: Search, path: '/mobile/channel/market' },
      { id: 'commission', label: '佣金', icon: DollarSign, path: '/mobile/channel/commission' },
      { id: 'profile', label: '我的', icon: User, path: '/mobile/channel/profile' },
    ],
    admin: [
        { id: 'home', label: '概览', icon: LayoutDashboard, path: '/mobile/admin/home' },
        { id: 'properties', label: '房源', icon: Building, path: '/mobile/admin/properties' },
        { id: 'merchants', label: '商户', icon: Building2, path: '/mobile/admin/merchants' },
        { id: 'analytics', label: '数据', icon: TrendingUp, path: '/mobile/admin/analytics' },
        { id: 'finance', label: '财务', icon: PieChart, path: '/mobile/admin/finance' },
        { id: 'profile', label: '我的', icon: User, path: '/mobile/admin/profile' },
      ]
  };

  const currentNav = navConfigs[mode as keyof typeof navConfigs];
  const appTitles: Record<string, string> = {
      tenant: '寓见·安心住',
      employee: '公寓管家助手',
      sales: '销售效能通',
      channel: '房产经纪人端',
      admin: '商家管理后台',
      landing: '移动端矩阵预览'
  };

  const appThemeColors: Record<string, string> = {
      tenant: 'bg-emerald-600',
      employee: 'bg-blue-600',
      sales: 'bg-indigo-600',
      channel: 'bg-orange-600',
      admin: 'bg-slate-900',
      landing: 'bg-slate-800'
  };

  return (
    <div className="bg-slate-800 min-h-screen flex justify-center items-center relative font-sans">
        {/* Exit Preview Button */}
        <button 
            onClick={() => navigate('/')}
            className="fixed top-6 right-6 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all backdrop-blur-sm z-50 border border-white/20"
        >
            <LogOut size={18} />
            <span className="hidden md:inline">退出预览</span>
        </button>

        <div className="text-white/50 absolute top-6 left-6 hidden md:block">
            <h2 className="font-bold text-lg">移动端矩阵预览</h2>
            <p className="text-sm">当前视角: {appTitles[mode] || '首页'}</p>
        </div>

        {/* Mobile Device Simulator */}
        <div className="w-full max-w-md bg-slate-50 shadow-2xl overflow-hidden relative h-[100vh] md:h-[85vh] md:rounded-[3rem] md:border-8 md:border-slate-900 ring-1 ring-slate-900/5">
            
            {/* Dynamic Status Bar */}
            <div className={`${appThemeColors[mode] || 'bg-slate-800'} h-12 flex items-center justify-center text-white font-medium shadow-sm sticky top-0 z-40 select-none transition-colors duration-300`}>
                {appTitles[mode]}
            </div>

            {/* Content Area */}
            <div className={`overflow-y-auto h-[calc(100%-3rem)] scroll-smooth bg-slate-50 ${currentNav ? 'pb-20' : ''}`}>
                <Outlet />
            </div>

            {/* Dynamic Bottom Tab Bar */}
            {currentNav && (
                <div className="absolute bottom-0 w-full bg-white border-t border-slate-200 flex justify-around items-center h-16 pb-2 z-50 animate-in slide-in-from-bottom duration-300">
                    {currentNav.map(item => {
                        const isActive = location.pathname.includes(item.path);
                        // Determine active color based on mode
                        let activeClass = 'text-blue-600';
                        if (mode === 'tenant') activeClass = 'text-emerald-600';
                        if (mode === 'sales') activeClass = 'text-indigo-600';
                        if (mode === 'channel') activeClass = 'text-orange-600';
                        if (mode === 'admin') activeClass = 'text-slate-900';

                        return (
                            <button 
                                key={item.id}
                                onClick={() => navigate(item.path)}
                                className={`flex flex-col items-center justify-center w-full h-full active:bg-slate-50 transition-colors ${isActive ? activeClass : 'text-slate-400'}`}
                            >
                                <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                                <span className="text-[10px] mt-1 font-medium">{item.label}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    </div>
  );
};
