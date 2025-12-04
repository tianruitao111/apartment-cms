
import React, { useState, useEffect, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingProvider } from './components/LoadingProvider';
import { FeatureConfig } from './types';
import { testApiConnection, startApiMonitoring } from './services/apiConnectionTest';
import { config } from './config';

// Mobile Imports
import { MobileLayout } from './components/MobileLayout';

// 懒加载组件
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const PropertyList = React.lazy(() => import('./pages/PropertyList'));
const PropertyForm = React.lazy(() => import('./pages/PropertyForm'));
const PropertyCalendar = React.lazy(() => import('./pages/PropertyCalendar'));
const TenantList = React.lazy(() => import('./pages/TenantList'));
const ContractList = React.lazy(() => import('./pages/ContractList'));
const Finance = React.lazy(() => import('./pages/Finance'));
const PaymentManagement = React.lazy(() => import('./pages/PaymentManagement'));
const Maintenance = React.lazy(() => import('./pages/Maintenance'));
const Settings = React.lazy(() => import('./pages/Settings'));
const Marketing = React.lazy(() => import('./pages/Marketing'));
const ExternalChannels = React.lazy(() => import('./pages/ExternalChannels'));
const SmartDevices = React.lazy(() => import('./pages/SmartDevices'));
const SaaSAdmin = React.lazy(() => import('./pages/SaaSAdmin'));
const Website = React.lazy(() => import('./pages/Website'));
const SubscriptionPackages = React.lazy(() => import('./pages/SubscriptionPackages'));
const RoleManagement = React.lazy(() => import('./pages/RoleManagement'));

// Mobile App 懒加载组件
const MobileLanding = React.lazy(() => import('./pages/mobile/MobileLanding'));
const MobileHome = React.lazy(() => import('./pages/mobile/MobileHome'));
const MobileTasks = React.lazy(() => import('./pages/mobile/MobileTasks'));
const MobileMarketing = React.lazy(() => import('./pages/mobile/MobileMarketing'));
const MobileProfile = React.lazy(() => import('./pages/mobile/MobileProfile'));
const MobileContractCreate = React.lazy(() => import('./pages/mobile/MobileContractCreate'));
const MobileCollections = React.lazy(() => import('./pages/mobile/MobileCollections'));

// Tenant App 懒加载组件
const MobileTenantHome = React.lazy(() => import('./pages/mobile/tenant/MobileTenantHome'));
const MobileFinance = React.lazy(() => import('./pages/mobile/MobileFinance'));
const MobileTenantServices = React.lazy(() => import('./pages/mobile/tenant/MobileTenantServices'));
const MobileTenantContract = React.lazy(() => import('./pages/mobile/tenant/MobileTenantContract'));
const MobileTenantDevices = React.lazy(() => import('./pages/mobile/tenant/MobileTenantDevices'));

// Sales App 懒加载组件
const MobileSalesHome = React.lazy(() => import('./pages/mobile/sales/MobileSalesDashboard'));
const MobileSalesLeads = React.lazy(() => import('./pages/mobile/sales/MobileSalesLeads'));
const MobileSalesLeadDetail = React.lazy(() => import('./pages/mobile/sales/MobileSalesLeadDetail'));
const MobileSalesFollowUp = React.lazy(() => import('./pages/mobile/sales/MobileSalesFollowUp'));

// Channel App 懒加载组件
const MobileChannelHome = React.lazy(() => import('./pages/mobile/channel/MobileChannelHome'));
const MobileChannelMarket = React.lazy(() => import('./pages/mobile/channel/MobileChannelMarket'));
const MobileChannelCommissionDetail = React.lazy(() => import('./pages/mobile/channel/MobileChannelCommissionDetail'));

// Admin App 懒加载组件
const MobileAdminHome = React.lazy(() => import('./pages/mobile/admin/MobileAdminHome'));
const MobileAdminProperties = React.lazy(() => import('./pages/mobile/admin/MobileAdminProperties'));
const MobileAdminFinance = React.lazy(() => import('./pages/mobile/MobileFinance'));
const MobileAdminMerchants = React.lazy(() => import('./pages/mobile/admin/MobileAdminMerchants'));
const MobileAdminMerchantDetail = React.lazy(() => import('./pages/mobile/admin/MobileAdminMerchantDetail'));
const MobileAdminAnalytics = React.lazy(() => import('./pages/mobile/admin/MobileAdminAnalytics'));


const App: React.FC = () => {
  // State to manage features for the current session (Simulating dynamic config)
  const [features, setFeatures] = useState<FeatureConfig>({
    marketing: true,
    finance_advanced: true,
    channels_external: true
  });

  // API连接状态
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  // 组件挂载时检查API连接
  useEffect(() => {
    const checkApiConnection = async () => {
      try {
        console.log('🔍 检查API连接状态...');
        
        // 在mock模式下，直接设置为已连接
        if (config.isMockMode) {
          console.log('✅ Mock模式下，API连接正常');
          setApiStatus('connected');
          return;
        }
        
        const healthCheck = await testApiConnection();
        
        if (healthCheck.overall.isConnected) {
          console.log('✅ API连接正常');
          setApiStatus('connected');
          
          // 启动API监控（生产环境可选）
          if (process.env.NODE_ENV === 'development') {
            startApiMonitoring(60000); // 每分钟检查一次
          }
        } else {
          console.warn('⚠️ API连接异常', healthCheck.overall.error);
          setApiStatus('disconnected');
        }
      } catch (error) {
        console.error('❌ API连接检查失败:', error);
        setApiStatus('disconnected');
      }
    };

    checkApiConnection();
  }, []);

  // 加载组件
  const LoadingSpinner = () => (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <span className="ml-3 text-slate-600 font-medium">加载中...</span>
    </div>
  );

  return (
    <Provider store={store}>
      <LoadingProvider>
        <ErrorBoundary>
          <Router>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
              {/* Public Website */}
              <Route path="/website" element={<Website />} />

              {/* Mobile App Matrix Routes */}
              <Route path="/mobile" element={<MobileLayout />}>
                <Route index element={<MobileLanding />} />
                
                {/* Shared / Common */}
                <Route path="contract/new" element={<MobileContractCreate />} />

                {/* 1. Employee App (Original) */}
                <Route path="employee/home" element={<MobileHome />} />
                <Route path="employee/tasks" element={<MobileTasks />} />
                <Route path="employee/marketing" element={<MobileMarketing />} />
                <Route path="employee/profile" element={<MobileProfile />} />
                <Route path="employee/collections" element={<MobileCollections />} />

                {/* 2. Tenant App */}
                <Route path="tenant/home" element={<MobileTenantHome />} />
                <Route path="tenant/wallet" element={<MobileFinance />} />
                <Route path="tenant/services" element={<MobileTenantServices />} />
                <Route path="tenant/contract/:id" element={<MobileTenantContract />} />
                <Route path="tenant/devices" element={<MobileTenantDevices />} />
                <Route path="tenant/profile" element={<MobileProfile />} /> {/* Reusing profile for demo */}

                {/* 3. Sales App */}
                <Route path="sales/home" element={<MobileSalesHome />} />
                <Route path="sales/leads" element={<MobileSalesLeads />} />
                <Route path="sales/lead/:leadId" element={<MobileSalesLeadDetail />} />
                <Route path="sales/follow-up" element={<MobileSalesFollowUp />} />
                <Route path="sales/profile" element={<MobileProfile />} />

                {/* 4. Channel App */}
                <Route path="channel/home" element={<MobileChannelHome />} />
                <Route path="channel/market" element={<MobileChannelMarket />} />
                <Route path="channel/commission" element={<MobileChannelCommissionDetail />} />
                <Route path="channel/profile" element={<MobileProfile />} />

                {/* 5. Admin App (New) */}
        <Route path="admin/home" element={<MobileAdminHome />} />
        <Route path="admin/properties" element={<MobileAdminProperties />} />
        <Route path="admin/merchants" element={<MobileAdminMerchants />} />
        <Route path="admin/merchants/:id" element={<MobileAdminMerchantDetail />} />
        <Route path="admin/merchants/edit/:id" element={<MobileAdminMerchants />} />
        <Route path="admin/analytics" element={<MobileAdminAnalytics />} />
        <Route path="admin/finance" element={<MobileAdminFinance />} /> {/* Use new admin finance page */}
        <Route path="admin/profile" element={<MobileProfile />} />

                {/* Legacy redirects */}
                <Route path="home" element={<Navigate to="/mobile/employee/home" replace />} />
                <Route path="tasks" element={<Navigate to="/mobile/employee/tasks" replace />} />
                <Route path="finance" element={<Navigate to="/mobile/tenant/wallet" replace />} />
              </Route>

              {/* PC / Admin Routes */}
              <Route path="/" element={<Layout features={features}><Outlet /></Layout>}>
                <Route index element={<Dashboard />} />
                <Route path="calendar" element={<PropertyCalendar />} />
                <Route path="properties" element={<PropertyList />} />
                <Route path="properties/new" element={<PropertyForm />} />
                <Route path="tenants" element={<TenantList />} />
                <Route path="contracts" element={<ContractList />} />
                <Route path="finance" element={<Finance />} />
                <Route path="payments" element={<PaymentManagement />} />
                <Route path="maintenance" element={<Maintenance />} />
                <Route path="marketing" element={<Marketing />} />
                <Route path="channels" element={<ExternalChannels />} />
                <Route path="smart-devices" element={<SmartDevices />} />
                <Route path="settings" element={<Settings />} />
                <Route path="saas-admin" element={<SaaSAdmin onUpdateFeatures={setFeatures} />} />
                <Route path="subscription" element={<SubscriptionPackages />} />
                <Route path="role-management" element={<RoleManagement />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Router>
      </ErrorBoundary>
    </LoadingProvider>
    </Provider>
  );
};

export default App;
