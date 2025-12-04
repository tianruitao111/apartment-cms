
import React, { useEffect, useState } from 'react';
import { ClipboardList, Wrench, Home, ScanLine, Wallet, Bell, Loader2, PenTool, AlertCircle, Brush, Timer, CheckSquare, Archive, LayoutGrid } from 'lucide-react';
import { Card, Select } from '../../components/UI';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Employee } from '../../types';
import { mockEmployees } from '../../services/mockData';

const MobileHome: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Simulation State for Role Switching
  const [demoRole, setDemoRole] = useState<string>('operation');

  // Load User Profile from API (Simulated)
  useEffect(() => {
    const loadData = async () => {
        setIsLoading(true);
        try {
            // Simulate finding an employee with the selected role for demo purposes
            const demoUser = mockEmployees.find(e => e.role === demoRole) || mockEmployees[0];
            setProfile(demoUser);
        } catch (e) {
            console.error("Failed to load profile");
        } finally {
            setTimeout(() => setIsLoading(false), 300);
        }
    };
    loadData();
  }, [demoRole]);

  // --- Role Configuration Maps ---
  const roleConfig: Record<string, { 
      title: string, 
      icon: any, 
      theme: string,
      stats: { label: string, value: string, sub?: string, icon?: any }[],
      actions: { label: string, icon: any, color: string, bg: string, link?: string, action?: () => void }[]
  }> = {
      operation: { // 管家/运营
          title: '运营组',
          icon: Home,
          theme: 'blue',
          stats: [
              { label: '待处理工单', value: '3', sub: '其中 1 个紧急', icon: ClipboardList },
              { label: '本月绩效', value: '98', sub: '排名 Top 3', icon: AlertCircle }
          ],
          actions: [
              { label: '发起签约', icon: PenTool, color: 'text-indigo-600', bg: 'bg-indigo-50', link: '/mobile/contract/new' },
              { label: '扫码查房', icon: ScanLine, color: 'text-blue-600', bg: 'bg-blue-50', action: () => alert('调起摄像头API...') },
              { label: '维修接单', icon: Wrench, color: 'text-orange-600', bg: 'bg-orange-50', link: '/mobile/tasks' },
              { label: '收租催缴', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', link: '/mobile/employee/collections' }
          ]
      },
      maintenance: { // 维修
          title: '维修组',
          icon: Wrench,
          theme: 'orange',
          stats: [
              { label: '待修工单', value: '5', sub: '今日新增 +2', icon: Wrench },
              { label: '平均耗时', value: '45m', sub: '效率达标', icon: Timer }
          ],
          actions: [
              { label: '我的工单', icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-50', link: '/mobile/tasks' },
              { label: '抢单大厅', icon: LayoutGrid, color: 'text-orange-600', bg: 'bg-orange-50', link: '/mobile/tasks' },
              { label: '耗材申领', icon: Archive, color: 'text-purple-600', bg: 'bg-purple-50', action: () => alert('跳转库存管理...') },
              { label: '完工拍照', icon: ScanLine, color: 'text-green-600', bg: 'bg-green-50', action: () => alert('调起相机...') }
          ]
      },
      cleaning: { // 保洁
          title: '保洁组',
          icon: Brush,
          theme: 'green',
          stats: [
              { label: '待保洁', value: '2', sub: '1 间退租保洁', icon: Brush },
              { label: '服务评分', value: '4.9', sub: '五星好评', icon: CheckSquare }
          ],
          actions: [
              { label: '保洁任务', icon: ClipboardList, color: 'text-green-600', bg: 'bg-green-50', link: '/mobile/tasks' },
              { label: '物资补充', icon: Archive, color: 'text-orange-600', bg: 'bg-orange-50', action: () => alert('物资申请...') },
              { label: '发现问题', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', action: () => alert('上报房屋损坏...') },
              { label: '打卡签到', icon: ScanLine, color: 'text-blue-600', bg: 'bg-blue-50', action: () => alert('定位打卡...') }
          ]
      }
  };

  // Fallback for admin or unknown roles - Safety Check Added
  const currentRole = (profile?.role && roleConfig[profile.role]) ? profile.role : 'operation';
  const config = roleConfig[currentRole];

  if (isLoading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="animate-spin" size={32} />
              <span className="text-xs">加载配置中...</span>
          </div>
      );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 p-4">
      
      {/* Demo Switcher (For Presentation) */}
      <div className="bg-slate-100 p-2 rounded-lg text-xs flex gap-2 items-center">
           <span className="font-bold text-slate-500 shrink-0">演示角色切换:</span>
           <select 
             className="bg-white border border-slate-300 rounded px-2 py-1 w-full"
             value={demoRole}
             onChange={(e) => setDemoRole(e.target.value)}
           >
               <option value="operation">管家/运营 (Operation)</option>
               <option value="maintenance">维修师傅 (Maintenance)</option>
               <option value="cleaning">保洁阿姨 (Cleaning)</option>
           </select>
      </div>

      {/* Header / Greetings */}
      <div className="flex justify-between items-center pt-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">你好, {profile?.name || '员工'}</h1>
          <p className="text-sm text-slate-500 flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${config.theme === 'orange' ? 'bg-orange-500' : config.theme === 'green' ? 'bg-green-500' : 'bg-blue-500'}`}></span>
              {config.title} | 今日状态: 在岗
          </p>
        </div>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border border-white shadow-sm ${config.theme === 'orange' ? 'bg-orange-100 text-orange-600' : config.theme === 'green' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
            {profile?.name?.[0] || 'U'}
        </div>
      </div>

      {/* Dynamic Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {config.stats.map((stat, i) => (
            <div key={i} className={`p-4 rounded-xl shadow-sm relative overflow-hidden ${i === 0 ? `bg-gradient-to-br from-${config.theme}-600 to-${config.theme}-500 text-white shadow-lg` : 'bg-white border border-slate-100'}`}>
                {i === 0 && (
                    <div className="absolute top-0 right-0 p-2 opacity-20">
                        <stat.icon size={40} />
                    </div>
                )}
                <p className={`${i === 0 ? `text-${config.theme}-100` : 'text-slate-500'} text-xs`}>{stat.label}</p>
                <p className={`text-3xl font-bold mt-1 ${i === 0 ? '' : 'text-slate-800'}`}>{stat.value}</p>
                <p className={`text-xs mt-2 ${i === 0 ? `text-${config.theme}-200` : 'text-green-500'}`}>{stat.sub}</p>
            </div>
        ))}
      </div>

      {/* Dynamic Quick Actions */}
      <div>
        <h2 className="text-sm font-bold text-slate-900 mb-3">常用功能</h2>
        <div className="grid grid-cols-4 gap-3">
          {config.actions.map((action, i) => (
              <button 
                key={i} 
                className="flex flex-col items-center gap-2 active:opacity-70" 
                onClick={() => action.link 
                    ? navigate(action.link, { state: { role: currentRole } }) 
                    : action.action && action.action()
                }
              >
                <div className={`w-12 h-12 ${action.bg} ${action.color} rounded-2xl flex items-center justify-center shadow-sm`}>
                  <action.icon size={20} />
                </div>
                <span className="text-xs text-slate-600">{action.label}</span>
              </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div>
        <h2 className="text-sm font-bold text-slate-900 mb-3">最新消息</h2>
        <Card className="divide-y divide-slate-100">
          <div className="p-3 flex gap-3 items-start">
            <div className="bg-red-100 p-2 rounded-full text-red-500 shrink-0">
              <Bell size={14} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800">
                  {currentRole === 'maintenance' ? '新维修工单' : currentRole === 'cleaning' ? '新保洁任务' : '系统通知'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                  {currentRole === 'maintenance' ? '朝阳区阳光花园3-2-101 报修空调漏水，请及时处理。' : 
                   currentRole === 'cleaning' ? '书香公寓 1-1-502 租客退租，请进行深度保洁。' : 
                   '11月账单生成完毕，请及时确认。'}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">10分钟前</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MobileHome;
