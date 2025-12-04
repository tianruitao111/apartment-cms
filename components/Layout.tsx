

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Home, Users, FileText, Banknote, Wrench, Settings, Bell, Menu, Megaphone, ShieldCheck, Smartphone, Building2, Wifi, Calendar, Globe } from 'lucide-react';
import { FeatureConfig } from '../types';
import { UserOnboarding } from './UserOnboarding';

interface LayoutProps {
  children: React.ReactNode;
  features?: FeatureConfig;
}

const NavItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
      active 
        ? 'bg-blue-50 text-blue-600' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <Icon size={20} />
    <span>{label}</span>
  </Link>
);

export const Layout: React.FC<LayoutProps> = ({ children, features }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  
  // Default features if not provided (development mode)
  const activeFeatures = typeof features === 'object' && features !== null ? features : {
    marketing: true,
    finance_advanced: true,
    channels_external: true
  };

  const isSaaSAdmin = location.pathname.startsWith('/saas-admin');

  // 检查是否需要显示用户引导
  useEffect(() => {
    // 模拟用户ID，实际应从认证系统获取
    const userId = 'test-user-123';
    const hasSeenTour = localStorage.getItem(`onboarding-seen-${userId}`);
    
    // 只在非管理员页面显示引导
    if (!hasSeenTour && !isSaaSAdmin) {
      // 延迟显示，让页面加载完成
      const timer = setTimeout(() => {
        setShowOnboarding(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isSaaSAdmin]);

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${isSaaSAdmin ? 'bg-purple-600' : 'bg-blue-600'}`}>
            {isSaaSAdmin ? <ShieldCheck className="text-white" size={18} /> : <Home className="text-white" size={18} />}
          </div>
          <span className="text-lg font-bold text-slate-800">
            {isSaaSAdmin ? '平台管理后台' : '公寓管家'}
          </span>
        </div>

        <nav className="p-4 space-y-1">
          {isSaaSAdmin ? (
            // SaaS Admin Navigation
            <>
                <NavItem to="/saas-admin" icon={LayoutDashboard} label="商户概览" active={isActive('/saas-admin')} />
                <div className="px-4 py-2 mt-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">平台配置</div>
                <NavItem to="#" icon={Settings} label="全局设置" active={false} />
                <NavItem to="#" icon={Banknote} label="套餐定价" active={false} />
                <div className="px-4 py-2 mt-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">计费管理</div>
                <NavItem to="#" icon={Banknote} label="订阅管理" active={false} />
                <NavItem to="#" icon={Settings} label="支付配置" active={false} />
            </>
          ) : (
            // Merchant Navigation
            <>
                <NavItem to="/" icon={LayoutDashboard} label="仪表盘" active={isActive('/')} />
                <NavItem to="/calendar" icon={Calendar} label="房务日历" active={isActive('/calendar')} />
                <NavItem to="/properties" icon={Home} label="房源管理" active={isActive('/properties') || isActive('/properties/new')} />
                <NavItem to="/tenants" icon={Users} label="租客管理" active={isActive('/tenants')} />
                <NavItem to="/contracts" icon={FileText} label="合同管理" active={isActive('/contracts')} />
                <NavItem to="/finance" icon={Banknote} label="财务管理" active={isActive('/finance')} />
                
                {activeFeatures.marketing && (
                    <NavItem to="/marketing" icon={Megaphone} label="营销推广" active={isActive('/marketing')} />
                )}

                {activeFeatures.channels_external && (
                    <NavItem to="/channels" icon={Building2} label="渠道分销" active={isActive('/channels')} />
                )}
                
                <NavItem to="/maintenance" icon={Wrench} label="运维维修" active={isActive('/maintenance')} />
                <NavItem to="/smart-devices" icon={Wifi} label="智能硬件" active={isActive('/smart-devices')} />
                <NavItem to="/role-management" icon={ShieldCheck} label="角色管理" active={isActive('/role-management')} />
                <NavItem to="/settings" icon={Settings} label="系统设置" active={isActive('/settings')} />
                <NavItem to="/subscription" icon={Banknote} label="订阅管理" active={isActive('/subscription')} />
            </>
          )}
        </nav>
        
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-100 bg-slate-50 space-y-2">
          {/* Mobile App Preview Button */}
          <Link 
            to="/mobile"
            className="w-full flex items-center justify-center gap-2 p-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
             <Smartphone size={16} /> 员工端小程序
          </Link>

          {!isSaaSAdmin ? (
             <div className="grid grid-cols-2 gap-2">
                 <button 
                    onClick={() => navigate('/saas-admin')}
                    className="flex items-center justify-center gap-1 p-2 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium hover:bg-purple-200 transition-colors"
                 >
                     <ShieldCheck size={14} /> 平台视角
                 </button>
                 <button 
                    onClick={() => navigate('/website')}
                    className="flex items-center justify-center gap-1 p-2 bg-slate-200 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-300 transition-colors"
                 >
                     <Globe size={14} /> 官网预览
                 </button>
             </div>
          ) : (
             <button 
                onClick={() => navigate('/')}
                className="w-full flex items-center justify-center gap-2 p-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
             >
                 <Home size={16} /> 返回商家后台
             </button>
          )}
          
          <div className="flex items-center gap-3 pt-2">
            <img src="https://picsum.photos/40/40" alt="Admin" className="w-10 h-10 rounded-full" />
            <div>
              <p className="text-sm font-medium text-slate-900">{isSaaSAdmin ? '平台运营' : '管理员'}</p>
              <p className="text-xs text-slate-500">{isSaaSAdmin ? 'Super Admin' : '店长'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8">
          <button 
            className="md:hidden p-2 -ml-2 text-slate-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu size={24} />
          </button>
          <div className="flex-1" /> {/* Spacer */}
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
      
      {/* Overlay for mobile menu */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* User Onboarding Tour */}
      <UserOnboarding 
        isVisible={showOnboarding} 
        onClose={handleCloseOnboarding} 
        userId="test-user-123" 
      />
    </div>
  );
};