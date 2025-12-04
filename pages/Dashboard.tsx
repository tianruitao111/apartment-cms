import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeDollarSign, Home, Ban, TrendingUp, BarChart3, PieChart, Users, Building2, RefreshCw, Calendar, MapPin, Clock, Star } from 'lucide-react';
import { Card, Badge, Select, Button } from '../components/UI';
import { BarChart, LineChart, PieChart as PieChartComponent, MetricsGrid } from '../components/Charts';
import { api } from '../services/api';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [currentView, setCurrentView] = useState<'overview' | 'analytics'>('overview');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');

  // Async Data State
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
        const res = await api.dashboard.getOverview();
        if (res.success) {
            setDashboardData(res.data);
            setLastUpdated(new Date());
        } else {
            setError(res.message || "加载失败");
        }
    } catch (e: any) {
        console.error("Failed to load dashboard:", e);
        setError(e.message || "加载失败");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 300 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, []);

  // Enhanced metrics for better visualization - 移到hooks调用之后
  const { stats, revenueTrend, todos, analytics } = dashboardData || {};
  const enhancedMetrics = useMemo(() => {
    if (!dashboardData || !stats) return [];
    
    return [
      {
        title: "本月营收",
        value: `¥${stats.find(s => s.label === "本月收款")?.value.replace('¥ ', '') || '0'}`,
        change: { value: 12.5, type: 'increase' },
        chartData: [45, 52, 38, 65, 72, 68, 80],
        color: '#10b981',
        icon: <BadgeDollarSign className="text-emerald-600" size={24} />
      },
      {
        title: "在租房源",
        value: stats.find(s => s.label === "在租房源")?.value.replace(' 间', '') || '0',
        change: { value: 3.2, type: 'increase' },
        chartData: [12, 15, 18, 20, 22, 25, 28],
        color: '#3b82f6',
        icon: <Home className="text-blue-600" size={24} />
      },
      {
        title: "空置房源",
        value: stats.find(s => s.label === "空置房源")?.value.replace(' 间', '') || '0',
        change: { value: 5.1, type: 'decrease' },
        chartData: [8, 6, 5, 4, 3, 2, 1],
        color: '#f59e0b',
        icon: <Ban className="text-orange-600" size={24} />
      },
      {
        title: "出租率",
        value: stats.find(s => s.label === "出租率")?.value || '0%',
        change: { value: 1.8, type: 'increase' },
        chartData: [75, 78, 80, 82, 85, 88, 90],
        color: '#8b5cf6',
        icon: <TrendingUp className="text-purple-600" size={24} />
      }
    ];
  }, [dashboardData, stats]);

  // Icons Helper
  const getIcon = (type: string) => {
      switch(type) {
          case 'money': return <BadgeDollarSign className="text-emerald-600" size={24} />;
          case 'home': return <Home className="text-blue-600" size={24} />;
          case 'alert': return <Ban className="text-slate-600" size={24} />;
          case 'trend': return <TrendingUp className="text-orange-600" size={24} />;
          default: return <Home />;
      }
  };

  const getBg = (type: string) => {
      switch(type) {
          case 'money': return 'bg-emerald-50';
          case 'home': return 'bg-blue-50';
          case 'alert': return 'bg-slate-100';
          case 'trend': return 'bg-orange-50';
          default: return 'bg-slate-50';
      }
  };

  // Conditional renders - 必须在所有hooks之后
  if (error) {
      return (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Ban className="text-red-500" size={32} />
              <p className="text-red-600 font-medium">{error}</p>
              <button 
                  onClick={fetchData}
                  className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                  <RefreshCw size={16} />
                  重试
              </button>
          </div>
      );
  }

  if (isLoading && !dashboardData) {
      return (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
              <RefreshCw className="animate-spin text-blue-500" size={32} />
              <p>正在分析运营数据...</p>
          </div>
      );
  }

  if (!dashboardData) {
    return (
        <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
            <Ban className="text-red-500" size={32} />
            <p>无法加载数据，请检查网络连接或重新登录</p>
            <button 
                onClick={() => navigate('/login')}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
                重新登录
            </button>
        </div>
    );
  }

  // Enhanced chart data - 确保数据有效性
  const occupancyChartData = [
    { label: '一室', value: Number(45) || 0, color: '#3b82f6' },
    { label: '两室', value: Number(32) || 0, color: '#10b981' },
    { label: '三室', value: Number(18) || 0, color: '#f59e0b' },
    { label: '其他', value: Number(5) || 0, color: '#8b5cf6' }
  ];

  const revenueChartData = [
    { x: '1月', y: Number(45000) || 0 },
    { x: '2月', y: Number(52000) || 0 },
    { x: '3月', y: Number(48000) || 0 },
    { x: '4月', y: Number(65000) || 0 },
    { x: '5月', y: Number(72000) || 0 },
    { x: '6月', y: Number(68000) || 0 }
  ];

  const regionDistribution = [
    { label: '朝阳区', value: Number(35) || 0, color: '#3b82f6' },
    { label: '海淀区', value: Number(28) || 0, color: '#10b981' },
    { label: '丰台区', value: Number(18) || 0, color: '#f59e0b' },
    { label: '东城区', value: Number(12) || 0, color: '#8b5cf6' },
    { label: '其他', value: Number(7) || 0, color: '#ef4444' }
  ];

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              {currentView === 'overview' ? '工作台 & 仪表盘' : '业务分析看板'}
              {isLoading && <RefreshCw size={14} className="animate-spin text-slate-400" />}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            数据更新于 {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        
        <div className="flex items-center gap-1 sm:gap-2 bg-white p-1 rounded-lg sm:rounded-xl shadow-sm border border-slate-200 mobile-button-group">
            <button
                onClick={() => setCurrentView('overview')}
                className={`px-2 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold rounded-md sm:rounded-lg transition-all flex items-center gap-1 sm:gap-2 ${currentView === 'overview' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <Home size={14} className="sm:size-4" /> <span className="hidden xs:inline">运营总览</span>
            </button>
            <button
                onClick={() => setCurrentView('analytics')}
                className={`px-2 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold rounded-md sm:rounded-lg transition-all flex items-center gap-1 sm:gap-2 ${currentView === 'analytics' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <BarChart3 size={14} className="sm:size-4" /> <span className="hidden xs:inline">业务分析</span>
            </button>
        </div>
      </div>

      {/* ==================== OVERVIEW VIEW ==================== */}
      {currentView === 'overview' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
            {/* Enhanced Metrics Grid */}
            <MetricsGrid metrics={enhancedMetrics} />
            
            {/* Quick Actions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <Card className="p-3 sm:p-4 text-center cursor-pointer hover:shadow-md transition-shadow bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 mobile-card">
                    <Calendar className="mx-auto text-blue-600 mb-1 sm:mb-2" size={20} />
                    <p className="font-medium text-blue-800 text-sm sm:text-base">今日带看</p>
                    <p className="text-xl sm:text-2xl font-bold text-blue-900">3</p>
                </Card>
                <Card className="p-3 sm:p-4 text-center cursor-pointer hover:shadow-md transition-shadow bg-gradient-to-br from-green-50 to-green-100 border-green-200 mobile-card">
                    <Star className="mx-auto text-green-600 mb-1 sm:mb-2" size={20} />
                    <p className="font-medium text-green-800 text-sm sm:text-base">优质房源</p>
                    <p className="text-xl sm:text-2xl font-bold text-green-900">12</p>
                </Card>
                <Card className="p-3 sm:p-4 text-center cursor-pointer hover:shadow-md transition-shadow bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 mobile-card">
                    <Clock className="mx-auto text-orange-600 mb-1 sm:mb-2" size={20} />
                    <p className="font-medium text-orange-800 text-sm sm:text-base">即将到期</p>
                    <p className="text-xl sm:text-2xl font-bold text-orange-900">5</p>
                </Card>
                <Card className="p-3 sm:p-4 text-center cursor-pointer hover:shadow-md transition-shadow bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 mobile-card">
                    <MapPin className="mx-auto text-purple-600 mb-1 sm:mb-2" size={20} />
                    <p className="font-medium text-purple-800 text-sm sm:text-base">热门区域</p>
                    <p className="text-xl sm:text-2xl font-bold text-purple-900">朝阳</p>
                </Card>
            </div>

            {/* Enhanced Charts Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Revenue Trend Chart */}
                <Card className="sm:col-span-2 lg:col-span-2 p-4 sm:p-6 mobile-card">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
                        <h2 className="text-base sm:text-lg font-semibold text-slate-900 flex items-center gap-2">
                            <TrendingUp size={18} className="text-green-500" /> 营收趋势分析
                        </h2>
                        <Select className="w-full sm:w-32 text-sm" options={[
                            {label: '近半年', value: '6m'}, 
                            {label: '近一年', value: '1y'},
                            {label: '季度', value: 'quarter'}
                        ]} />
                    </div>
                    <div className="mobile-chart-container">
                        <LineChart 
                            data={revenueChartData} 
                            height={150}
                            color="#10b981"
                        />
                    </div>
                </Card>

                {/* Property Distribution */}
                <Card className="p-4 sm:p-6 mobile-card">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                        <Home size={18} className="text-blue-500" /> 户型分布
                    </h2>
                    <div className="flex justify-center">
                        <PieChartComponent 
                            data={occupancyChartData}
                            size={140}
                        />
                    </div>
                </Card>
            </div>

            {/* Additional Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Region Distribution */}
                <Card className="p-4 sm:p-6">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <MapPin size={20} className="text-purple-500" /> 区域房源分布
                    </h2>
                    <BarChart 
                        data={regionDistribution}
                        height={180}
                        showValues={true}
                    />
                </Card>

                {/* To-Do Section */}
                <Card className="p-4 sm:p-6">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <Clock size={20} className="text-orange-500" /> 待办事项
                    </h2>
                    <div className="space-y-3">
                        {todos.map((item: any) => (
                            <div 
                                key={item.id} 
                                className="p-3 border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors group"
                                onClick={() => navigate(item.link)}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            {item.type === 'urgent' && <div className="w-2 h-2 rounded-full bg-red-500"></div>}
                                            <h3 className="font-semibold text-slate-800">{item.title}</h3>
                                        </div>
                                        <p className="text-slate-500 text-sm">{item.desc}</p>
                                    </div>
                                    <Badge color={item.type === 'urgent' ? 'red' : 'yellow'} className="group-hover:scale-105 transition-transform">
                                        {item.count} 项
                                    </Badge>
                                </div>
                                <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between items-center">
                                    <span className="text-xs text-slate-400">最后更新: 今天</span>
                                    <span className="text-xs text-blue-600 font-medium hover:underline">处理 &rarr;</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
      )}

      {/* ==================== ANALYTICS VIEW ==================== */}
      {currentView === 'analytics' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
             {/* Time Range Filter */}
             <div className="flex justify-end">
                <div className="bg-white p-1 rounded-lg border border-slate-200 shadow-sm flex">
                    {[
                        { id: 'week', label: '近7天' },
                        { id: 'month', label: '本月' },
                        { id: 'quarter', label: '本季度' }
                    ].map(t => (
                        <button 
                            key={t.id}
                            onClick={() => setTimeRange(t.id as any)}
                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${timeRange === t.id ? 'bg-slate-100 text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
             </div>

             {/* Core Metrics (Funnel) */}
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                 {/* Viewings Card */}
                 <Card className="p-4 sm:p-6 border-t-4 border-t-blue-500 mobile-card">
                     <div className="flex justify-between items-start mb-3 sm:mb-4">
                         <div>
                             <p className="text-slate-500 font-medium text-sm">总带看量 (次)</p>
                             <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{analytics.viewings.total}</h3>
                         </div>
                         <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                             <Users size={20} className="sm:size-6" />
                         </div>
                     </div>
                     <div className="space-y-3">
                         <div className="flex justify-between items-center text-sm">
                             <span className="flex items-center gap-2 text-slate-600"><Building2 size={14}/> 自营团队</span>
                             <span className="font-bold">{analytics.viewings.internal} <span className="text-slate-400 font-normal text-xs">({Math.round(analytics.viewings.internal/analytics.viewings.total*100)}%)</span></span>
                         </div>
                         <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                             <div className="bg-blue-500 h-full rounded-full" style={{width: `${analytics.viewings.internal/analytics.viewings.total*100}%`}}></div>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                             <span className="flex items-center gap-2 text-slate-600"><Users size={14}/> 外部渠道</span>
                             <span className="font-bold">{analytics.viewings.external} <span className="text-slate-400 font-normal text-xs">({Math.round(analytics.viewings.external/analytics.viewings.total*100)}%)</span></span>
                         </div>
                     </div>
                 </Card>

                 {/* Deals Card */}
                 <Card className="p-4 sm:p-6 border-t-4 border-t-emerald-500 mobile-card">
                     <div className="flex justify-between items-start mb-3 sm:mb-4">
                         <div>
                             <p className="text-slate-500 font-medium text-sm">总成交量 (单)</p>
                             <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{analytics.deals.total}</h3>
                         </div>
                         <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
                             <BadgeDollarSign size={20} className="sm:size-6" />
                         </div>
                     </div>
                     <div className="space-y-3">
                         <div className="flex justify-between items-center text-sm">
                             <span className="flex items-center gap-2 text-slate-600"><Building2 size={14}/> 自营成交</span>
                             <span className="font-bold">{analytics.deals.internal}</span>
                         </div>
                         <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                             <div className="bg-emerald-500 h-full rounded-full" style={{width: `${analytics.deals.internal/analytics.deals.total*100}%`}}></div>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                             <span className="flex items-center gap-2 text-slate-600"><Users size={14}/> 渠道成交</span>
                             <span className="font-bold">{analytics.deals.external}</span>
                         </div>
                     </div>
                 </Card>

                 {/* Conversion Card */}
                 <Card className="p-4 sm:p-6 border-t-4 border-t-orange-500 flex flex-col justify-between mobile-card">
                     <div>
                         <div className="flex justify-between items-start mb-2">
                             <p className="text-slate-500 font-medium text-sm">带看转化率</p>
                             <div className="bg-orange-50 p-2 rounded-lg text-orange-600">
                                 <TrendingUp size={20} className="sm:size-6" />
                             </div>
                         </div>
                         <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
                             {Math.round((analytics.deals.total / analytics.viewings.total) * 100)}%
                         </h3>
                         <p className="text-xs text-slate-400 mt-2">每 10 次带看成交 {Math.round((analytics.deals.total / analytics.viewings.total) * 10)} 单</p>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-4 sm:mt-6">
                         <div className="bg-slate-50 p-2 rounded text-center">
                             <p className="text-xs text-slate-500">自营转化</p>
                             <p className="font-bold text-slate-900 text-sm sm:text-base">{Math.round((analytics.deals.internal / analytics.viewings.internal) * 100)}%</p>
                         </div>
                         <div className="bg-slate-50 p-2 rounded text-center">
                             <p className="text-xs text-slate-500">渠道转化</p>
                             <p className="font-bold text-slate-900 text-sm sm:text-base">{Math.round((analytics.deals.external / analytics.viewings.external) * 100)}%</p>
                         </div>
                     </div>
                 </Card>
             </div>

             {/* Charts & Analysis */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 {/* Trend Chart */}
                 <Card className="lg:col-span-2 p-6">
                     <div className="flex justify-between items-center mb-6">
                         <h3 className="font-bold text-slate-900 flex items-center gap-2">
                             <BarChart3 size={20} className="text-indigo-500"/> 业务趋势分析
                         </h3>
                         <div className="flex items-center gap-4 text-xs">
                             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400"></div> 带看量</span>
                             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> 成交量</span>
                         </div>
                     </div>
                     <div className="h-64 flex items-end justify-between gap-4">
                         {analytics.viewings.chart.map((val: number, i: number) => {
                             const dealVal = analytics.deals.chart[i];
                             const maxH = Math.max(...analytics.viewings.chart);
                             return (
                                 <div key={i} className="flex-1 flex flex-col justify-end items-center gap-1 group h-full">
                                     <div className="w-full flex justify-center gap-1 items-end h-[90%] relative">
                                         {/* Viewing Bar */}
                                         <div 
                                            className="w-3 md:w-6 bg-blue-400 rounded-t hover:bg-blue-500 transition-all relative"
                                            style={{height: `${val/maxH * 100}%`}}
                                         >
                                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10">
                                                带看:{val}
                                            </div>
                                         </div>
                                         {/* Deal Bar */}
                                         <div 
                                            className="w-3 md:w-6 bg-emerald-500 rounded-t hover:bg-emerald-600 transition-all relative"
                                            style={{height: `${dealVal/maxH * 100}%`}}
                                         >
                                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10">
                                                成交:{dealVal}
                                            </div>
                                         </div>
                                     </div>
                                     <span className="text-xs text-slate-400">D-{i+1}</span>
                                 </div>
                             )
                         })}
                     </div>
                 </Card>

                 {/* Source Distribution */}
                 <div className="space-y-6">
                     <Card className="p-6">
                         <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                             <PieChart size={20} className="text-purple-500"/> 成交来源占比
                         </h3>
                         <div className="flex justify-center py-4 relative">
                             {/* Simplified Pie Chart Representation with CSS Conic Gradient */}
                             <div 
                                className="w-40 h-40 rounded-full border-8 border-slate-50 relative"
                                style={{
                                    background: `conic-gradient(#3b82f6 0% ${analytics.sourceDistribution.internal}%, #10b981 ${analytics.sourceDistribution.internal}% 100%)`
                                }}
                             >
                                 <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center">
                                     <span className="text-xs text-slate-400">总成交</span>
                                     <span className="text-2xl font-bold text-slate-900">{analytics.deals.total}</span>
                                 </div>
                             </div>
                         </div>
                         <div className="flex justify-center gap-6 mt-2">
                             <div className="text-center">
                                 <div className="flex items-center gap-1 justify-center text-blue-600 font-bold">
                                     <div className="w-2 h-2 rounded-full bg-blue-500"></div> {analytics.sourceDistribution.internal}%
                                 </div>
                                 <p className="text-xs text-slate-400">自营团队</p>
                             </div>
                             <div className="text-center">
                                 <div className="flex items-center gap-1 justify-center text-green-600 font-bold">
                                     <div className="w-2 h-2 rounded-full bg-green-500"></div> {analytics.sourceDistribution.external}%
                                 </div>
                                 <p className="text-xs text-slate-400">外部渠道</p>
                             </div>
                         </div>
                     </Card>
                 </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;