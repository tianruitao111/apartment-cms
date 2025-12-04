import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, Users, Home, DollarSign, BarChart3, PieChart, Calendar, Filter } from 'lucide-react';
import { Card, Button, Badge, Select } from '../../../components/UI';
import { api } from '../../../services/api';

const MobileAdminAnalytics: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'year'>('30d');
  
  // Mock analytics data
  const [analytics, setAnalytics] = useState({
    revenue: {
      total: 124500,
      trend: 5.2,
      breakdown: [
        { name: '租金', value: 105000 },
        { name: '服务费', value: 15000 },
        { name: '其他', value: 4500 }
      ]
    },
    occupancy: {
      rate: 92,
      total: 100,
      occupied: 92,
      vacant: 8
    },
    tenants: {
      total: 245,
      new: 15,
      renewal: 8
    },
    performance: [
      { month: '7月', revenue: 95000, tenants: 220 },
      { month: '8月', revenue: 102000, tenants: 225 },
      { month: '9月', revenue: 110000, tenants: 230 },
      { month: '10月', revenue: 118000, tenants: 237 },
      { month: '11月', revenue: 124500, tenants: 245 }
    ]
  });
  
  useEffect(() => {
    // Simulate API call
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, [timeRange]);
  
  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"></div>
          <p className="text-sm text-slate-500">加载中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-10 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
            <h1 className="text-xl font-bold text-slate-900">数据统计</h1>
          </div>
          <Select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="w-32"
            options={[
              { label: '7天', value: '7d' },
              { label: '30天', value: '30d' },
              { label: '90天', value: '90d' },
              { label: '全年', value: 'year' }
            ]}
          />
        </div>
      </div>
      
      {/* Key Metrics */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-none">
            <div className="flex items-center gap-2 mb-2 opacity-80">
              <DollarSign size={14} /> <span className="text-xs">总收入</span>
            </div>
            <p className="text-2xl font-bold">¥{analytics.revenue.total.toLocaleString()}</p>
            <p className="text-[10px] mt-1 flex items-center gap-1 text-green-300">
              <TrendingUp size={12} /> +{analytics.revenue.trend}%
            </p>
          </Card>
          
          <Card className="p-4 bg-gradient-to-br from-green-600 to-emerald-600 text-white border-none">
            <div className="flex items-center gap-2 mb-2 opacity-80">
              <Home size={14} /> <span className="text-xs">出租率</span>
            </div>
            <p className="text-2xl font-bold">{analytics.occupancy.rate}%</p>
            <p className="text-[10px] mt-1 text-white/80">
              {analytics.occupancy.occupied} 间已租
            </p>
          </Card>
          
          <Card className="p-4 bg-gradient-to-br from-orange-600 to-amber-600 text-white border-none">
            <div className="flex items-center gap-2 mb-2 opacity-80">
              <Users size={14} /> <span className="text-xs">租客总数</span>
            </div>
            <p className="text-2xl font-bold">{analytics.tenants.total}</p>
            <p className="text-[10px] mt-1 text-white/80">
              新增 {analytics.tenants.new} 人
            </p>
          </Card>
          
          <Card className="p-4 bg-gradient-to-br from-purple-600 to-violet-600 text-white border-none">
            <div className="flex items-center gap-2 mb-2 opacity-80">
              <Home size={14} /> <span className="text-xs">房源总数</span>
            </div>
            <p className="text-2xl font-bold">{analytics.occupancy.total}</p>
            <p className="text-[10px] mt-1 text-white/80">
              空置 {analytics.occupancy.vacant} 间
            </p>
          </Card>
        </div>
      </div>
      
      {/* Revenue Performance */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">业绩趋势</h3>
          <div className="space-y-4">
            {analytics.performance.map((item, index) => (
              <div key={item.month} className="flex items-end gap-3">
                <span className="text-sm text-slate-500 w-12">{item.month}</span>
                <div className="flex-1 flex items-end gap-2">
                  <div className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full bg-blue-600 rounded-t-lg transition-all hover:bg-blue-700 cursor-pointer"
                      style={{ height: `${(item.revenue / analytics.revenue.total) * 100}px`, maxHeight: '100px' }}
                    ></div>
                    <span className="text-xs mt-1 font-medium">¥{item.revenue.toLocaleString()}</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full bg-green-600 rounded-t-lg transition-all hover:bg-green-700 cursor-pointer"
                      style={{ height: `${(item.tenants / analytics.tenants.total) * 100}px`, maxHeight: '100px' }}
                    ></div>
                    <span className="text-xs mt-1 font-medium">{item.tenants}人</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-600"></div>
              <span className="text-xs text-slate-600">总收入</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span className="text-xs text-slate-600">租客数</span>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Revenue Breakdown */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">收入构成</h3>
          <div className="flex justify-between items-center">
            <div className="w-32 h-32">
              {/* Simple Pie Chart Simulation */}
              <div className="w-full h-full rounded-full bg-slate-100 relative overflow-hidden">
                {analytics.revenue.breakdown.map((item, index) => {
                  const total = analytics.revenue.breakdown.reduce((sum, item) => sum + item.value, 0);
                  const percentage = (item.value / total) * 100;
                  const startAngle = analytics.revenue.breakdown.slice(0, index).reduce((sum, item) => sum + (item.value / total) * 360, 0);
                  const endAngle = startAngle + (percentage / 100) * 360;
                  
                  return (
                    <div 
                      key={item.name}
                      className="absolute inset-0"
                      style={{
                        clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos(startAngle * Math.PI / 180)}% ${50 + 50 * Math.sin(startAngle * Math.PI / 180)}%, ${50 + 50 * Math.cos(endAngle * Math.PI / 180)}% ${50 + 50 * Math.sin(endAngle * Math.PI / 180)}%)`,
                        backgroundColor: index === 0 ? '#4F46E5' : index === 1 ? '#10B981' : '#F59E0B'
                      }}
                    ></div>
                  );
                })}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                    <DollarSign size={24} className="text-slate-600" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 ml-6 space-y-3">
              {analytics.revenue.breakdown.map((item, index) => {
                const total = analytics.revenue.breakdown.reduce((sum, item) => sum + item.value, 0);
                const percentage = Math.round((item.value / total) * 100);
                
                return (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: index === 0 ? '#4F46E5' : index === 1 ? '#10B981' : '#F59E0B' }}
                      ></div>
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">¥{item.value.toLocaleString()}</span>
                      <span className="text-xs text-slate-500">{percentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
      
      {/* Occupancy Details */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">房源状态</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <p className="text-sm text-green-600 mb-1">已出租</p>
              <h4 className="text-2xl font-bold text-green-800">{analytics.occupancy.occupied}</h4>
              <p className="text-xs text-green-600 mt-1">间</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <p className="text-sm text-orange-600 mb-1">空置</p>
              <h4 className="text-2xl font-bold text-orange-800">{analytics.occupancy.vacant}</h4>
              <p className="text-xs text-orange-600 mt-1">间</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">出租率</span>
              <span className="font-bold">{analytics.occupancy.rate}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-green-600 h-full transition-all duration-500"
                style={{ width: `${analytics.occupancy.rate}%` }}
              ></div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MobileAdminAnalytics;