
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Briefcase, ShoppingBag, Building2, ChevronRight, Smartphone, LayoutDashboard } from 'lucide-react';

const MobileLanding: React.FC = () => {
  const navigate = useNavigate();

  const apps = [
    {
      id: 'admin',
      name: '商家管理端',
      desc: 'B端老板：经营概览、房源管控、财务审批',
      path: '/mobile/admin/home',
      color: 'bg-slate-800',
      icon: LayoutDashboard
    },
    {
      id: 'employee',
      name: '管家/员工端',
      desc: 'B端内部：工单处理、抄表录入、日常巡检',
      path: '/mobile/employee/home',
      color: 'bg-blue-600',
      icon: Briefcase
    },
    {
      id: 'sales',
      name: '销售端 App',
      desc: 'B端销售：线索管理、跟进记录、业绩排行',
      path: '/mobile/sales/home',
      color: 'bg-indigo-600',
      icon: TrendingUpIcon
    },
    {
      id: 'channel',
      name: '渠道经纪人端',
      desc: 'B端外部：房源分销、佣金提现、客户报备',
      path: '/mobile/channel/home',
      color: 'bg-orange-600',
      icon: Building2
    },
    {
      id: 'tenant',
      name: '租客端 App',
      desc: 'C端小程序：在线签约、交租、报修、智能门锁',
      path: '/mobile/tenant/home',
      color: 'bg-emerald-600',
      icon: User
    }
  ];

  return (
    <div className="min-h-full bg-slate-100 p-6 flex flex-col justify-center">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
          <Smartphone size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">移动端矩阵预览</h1>
        <p className="text-sm text-slate-500 mt-2">请选择要模拟的角色视角</p>
      </div>

      <div className="space-y-4">
        {apps.map(app => (
          <div 
            key={app.id}
            onClick={() => navigate(app.path)}
            className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 active:scale-95 transition-transform cursor-pointer group"
          >
            <div className={`w-12 h-12 ${app.color} text-white rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
              <app.icon size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-900 text-lg">{app.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{app.desc}</p>
            </div>
            <ChevronRight className="text-slate-300 group-hover:text-slate-600" />
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <p className="text-xs text-slate-400">
          * 真实场景中，不同角色将通过不同的小程序/App入口访问
        </p>
      </div>
    </div>
  );
};

const TrendingUpIcon = ({size}: {size:number}) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
);

export default MobileLanding;
