
import React from 'react';
import { TrendingUp, Users, Home, AlertTriangle, ChevronRight, Wallet, CheckCircle2 } from 'lucide-react';
import { Card, Badge } from '../../../components/UI';
import { useNavigate } from 'react-router-dom';

const MobileAdminHome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Admin Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">工作台</h1>
          <p className="text-xs text-slate-500">今日概览</p>
        </div>
        <div className="bg-slate-100 px-2 py-1 rounded text-xs font-medium text-slate-600">
            寓见未来公寓
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 text-white border-none">
              <div className="flex items-center gap-2 mb-2 opacity-80">
                  <Wallet size={14} /> <span className="text-xs">本月实收</span>
              </div>
              <p className="text-2xl font-bold">¥ 12.4w</p>
              <p className="text-[10px] mt-1 text-green-400">环比 +5.2%</p>
          </Card>
          <Card className="p-4">
              <div className="flex items-center gap-2 mb-2 text-slate-500">
                  <Home size={14} /> <span className="text-xs">出租率</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">92%</p>
              <p className="text-[10px] mt-1 text-slate-400">空置 8 间</p>
          </Card>
      </div>

      {/* Todo Section */}
      <div>
          <h3 className="font-bold text-slate-900 mb-3">待办审批</h3>
          <div className="space-y-3">
              <Card className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <div className="bg-blue-50 p-2 rounded-full text-blue-600">
                          <CheckCircle2 size={18} />
                      </div>
                      <div>
                          <p className="font-bold text-sm">合同审批</p>
                          <p className="text-xs text-slate-500">租客：张三 (阳光花园)</p>
                      </div>
                  </div>
                  <button className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold">去审核</button>
              </Card>
              <Card className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <div className="bg-orange-50 p-2 rounded-full text-orange-600">
                          <AlertTriangle size={18} />
                      </div>
                      <div>
                          <p className="font-bold text-sm">退租申请</p>
                          <p className="text-xs text-slate-500">租客：李四 (书香公寓)</p>
                      </div>
                  </div>
                  <button className="border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold">查看</button>
              </Card>
          </div>
      </div>

      {/* Operation Stats */}
      <div>
          <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-900">运营数据</h3>
              <span className="text-xs text-slate-400">最近7天</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-3 divide-x divide-slate-100 text-center">
              <div>
                  <p className="text-xs text-slate-400 mb-1">带看量</p>
                  <p className="font-bold text-lg text-slate-800">42</p>
              </div>
              <div>
                  <p className="text-xs text-slate-400 mb-1">新签合同</p>
                  <p className="font-bold text-lg text-blue-600">5</p>
              </div>
              <div>
                  <p className="text-xs text-slate-400 mb-1">退租</p>
                  <p className="font-bold text-lg text-slate-800">1</p>
              </div>
          </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-4 gap-3">
          {[
              { label: '房源管理', icon: Home, color: 'text-blue-600', bg: 'bg-blue-50', path: '/mobile/admin/properties' },
              { label: '租客名录', icon: Users, color: 'text-green-600', bg: 'bg-green-50', path: '/tenants' }, // Navigate to PC view or mobile specific? keeping simple
              { label: '财务报表', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50', path: '/mobile/admin/finance' },
              { label: '员工管理', icon: Users, color: 'text-orange-600', bg: 'bg-orange-50', path: '/settings' },
          ].map((item, i) => (
              <button 
                key={i} 
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center gap-2 active:opacity-60"
              >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.bg} ${item.color}`}>
                      <item.icon size={20} />
                  </div>
                  <span className="text-xs font-medium text-slate-700">{item.label}</span>
              </button>
          ))}
      </div>
    </div>
  );
};

export default MobileAdminHome;
