import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Users, Clock, CheckCircle, BarChart3, PieChart, Bell, Filter, ArrowUpRight, ArrowDownRight, Calendar, Phone, MessageSquare, MapPin } from 'lucide-react';
import { Card, Button, Badge } from '../../../components/UI';
import { api } from '../../../services/api';

const MobileSalesDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  
  // Mock sales stats
  const [stats, setStats] = useState({
    newLeads: 15,
    inFollowUp: 8,
    visited: 5,
    closed: 3,
    conversionRate: 20,
    avgFollowUps: 4.5
  });
  
  // Mock lead sources
  const [leadSources, setLeadSources] = useState([
    { name: '安居客', value: 40, color: '#4F46E5' },
    { name: '链家', value: 25, color: '#10B981' },
    { name: '上门', value: 15, color: '#F59E0B' },
    { name: '老客推荐', value: 10, color: '#EC4899' },
    { name: '其他', value: 10, color: '#6B7280' }
  ]);
  
  // Mock follow-up tasks
  const [followUpTasks, setFollowUpTasks] = useState([
    { id: 1, leadName: '王先生', time: '今天 14:00', type: '看房', status: 'pending' },
    { id: 2, leadName: '李女士', time: '今天 16:30', type: '电话', status: 'pending' },
    { id: 3, leadName: '张总', time: '明天 10:00', type: '微信', status: 'pending' }
  ]);
  
  // Mock performance trend
  const [performanceTrend, setPerformanceTrend] = useState([
    { month: '7月', leads: 12, closed: 2 },
    { month: '8月', leads: 18, closed: 4 },
    { month: '9月', leads: 15, closed: 3 },
    { month: '10月', leads: 22, closed: 5 },
    { month: '11月', leads: 19, closed: 4 }
  ]);
  
  useEffect(() => {
    // Simulate API call
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);
  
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
        <h1 className="text-2xl font-bold text-slate-900">销售仪表盘</h1>
        <p className="text-xs text-slate-500 mt-1">欢迎回来，销售A！以下是您的销售数据</p>
      </div>
      
      {/* Stats Cards */}
      <div className="p-4 grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-500 mb-1">新增线索</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.newLeads}</h3>
              <div className="flex items-center gap-1 mt-1 text-xs">
                <ArrowUpRight size={14} className="text-green-600" />
                <span className="text-green-600 font-medium">+12%</span>
                <span className="text-slate-400">较上周</span>
              </div>
            </div>
            <div className="p-2 bg-indigo-50 rounded-full">
              <Users size={20} className="text-indigo-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-500 mb-1">跟进中</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.inFollowUp}</h3>
              <div className="flex items-center gap-1 mt-1 text-xs">
                <ArrowDownRight size={14} className="text-red-600" />
                <span className="text-red-600 font-medium">-5%</span>
                <span className="text-slate-400">较上周</span>
              </div>
            </div>
            <div className="p-2 bg-blue-50 rounded-full">
              <Clock size={20} className="text-blue-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-500 mb-1">已带看</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.visited}</h3>
              <div className="flex items-center gap-1 mt-1 text-xs">
                <ArrowUpRight size={14} className="text-green-600" />
                <span className="text-green-600 font-medium">+8%</span>
                <span className="text-slate-400">较上周</span>
              </div>
            </div>
            <div className="p-2 bg-amber-50 rounded-full">
              <MapPin size={20} className="text-amber-600" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-500 mb-1">已成交</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.closed}</h3>
              <div className="flex items-center gap-1 mt-1 text-xs">
                <ArrowUpRight size={14} className="text-green-600" />
                <span className="text-green-600 font-medium">+25%</span>
                <span className="text-slate-400">较上周</span>
              </div>
            </div>
            <div className="p-2 bg-purple-50 rounded-full">
              <CheckCircle size={20} className="text-purple-600" />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Key Metrics */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">关键指标</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">转化率</p>
              <div className="flex items-end gap-2">
                <h3 className="text-3xl font-bold text-indigo-600">{stats.conversionRate}%</h3>
                <div className="flex items-center gap-1 text-xs mb-1">
                  <ArrowUpRight size={14} className="text-green-600" />
                  <span className="text-green-600">+2%</span>
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">平均跟进次数</p>
              <h3 className="text-3xl font-bold text-blue-600">{stats.avgFollowUps}</h3>
              <div className="flex items-center gap-1 text-xs">
                <ArrowDownRight size={14} className="text-red-600" />
                <span className="text-red-600">-0.5</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Follow-up Tasks */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-bold text-slate-900">今日跟进</h3>
          <Button size="sm" variant="outline" onClick={() => navigate('/mobile/sales/follow-up')}>
            查看全部
          </Button>
        </div>
        
        <div className="space-y-3">
          {followUpTasks.map(task => (
            <Card key={task.id} className="p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${task.type === '看房' ? 'bg-purple-50' : task.type === '电话' ? 'bg-blue-50' : 'bg-green-50'}`}>
                  {task.type === '看房' ? <MapPin size={16} className="text-purple-600" /> : 
                   task.type === '电话' ? <Phone size={16} className="text-blue-600" /> : 
                   <MessageSquare size={16} className="text-green-600" />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800">{task.leadName}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock size={12} className="text-slate-400" />
                    <span className="text-xs text-slate-500">{task.time}</span>
                    <Badge color="blue" className="text-[10px]">{task.type}</Badge>
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => navigate('/mobile/sales/leads')}>
                处理
              </Button>
            </Card>
          ))}
        </div>
      </div>
      
      {/* Lead Sources */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">线索来源</h3>
          <div className="flex justify-between items-center">
            <div className="w-32 h-32">
              {/* Simple Pie Chart Simulation */}
              <div className="w-full h-full rounded-full bg-slate-100 relative overflow-hidden">
                {leadSources.map((source, index) => (
                  <div 
                    key={source.name}
                    className="absolute inset-0"
                    style={{
                      clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos((source.value / 100) * 2 * Math.PI) + 50 * Math.cos((source.value / 100) * 2 * Math.PI)}% ${50 + 50 * Math.sin((source.value / 100) * 2 * Math.PI)}%)`,
                      backgroundColor: source.color
                    }}
                  ></div>
                ))}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                    <PieChart size={24} className="text-indigo-600" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 ml-4 space-y-2">
              {leadSources.map(source => (
                <div key={source.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }}></div>
                  <div className="flex-1 flex justify-between">
                    <span className="text-sm">{source.name}</span>
                    <span className="text-sm font-bold">{source.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      
      {/* Performance Trend */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">业绩趋势</h3>
          <div className="space-y-4">
            {performanceTrend.map((item, index) => (
              <div key={item.month} className="flex items-end gap-4">
                <span className="text-sm text-slate-500 w-12">{item.month}</span>
                <div className="flex-1 flex items-end gap-2">
                  <div className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full rounded-t-lg bg-indigo-600 transition-all hover:bg-indigo-700 cursor-pointer"
                      style={{ height: `${item.leads * 4}px`, maxHeight: '120px' }}
                    ></div>
                    <span className="text-xs mt-1">{item.leads}条</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full rounded-t-lg bg-green-600 transition-all hover:bg-green-700 cursor-pointer"
                      style={{ height: `${item.closed * 4}px`, maxHeight: '120px' }}
                    ></div>
                    <span className="text-xs mt-1">{item.closed}单</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
              <span className="text-xs text-slate-600">新增线索</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span className="text-xs text-slate-600">已成交</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MobileSalesDashboard;