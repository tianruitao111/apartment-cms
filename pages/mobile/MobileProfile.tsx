
import React from 'react';
import { User, Settings, LogOut, ChevronRight, Shield, Monitor } from 'lucide-react';
import { Card } from '../../components/UI';
import { useNavigate } from 'react-router-dom';

const MobileProfile: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex items-center gap-4 py-4">
        <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow">
          <img src="https://picsum.photos/100/100" className="w-full h-full object-cover" alt="Avatar" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">王师傅</h1>
          <p className="text-sm text-slate-500">工号: S-001 | 维修部</p>
        </div>
      </div>

      {/* Stats Card */}
      <Card className="p-4 flex justify-around text-center divide-x divide-slate-100">
        <div>
          <p className="text-2xl font-bold text-slate-900">12</p>
          <p className="text-xs text-slate-500 mt-1">本月接单</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">4.9</p>
          <p className="text-xs text-slate-500 mt-1">服务评分</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">100%</p>
          <p className="text-xs text-slate-500 mt-1">准时率</p>
        </div>
      </Card>

      {/* Menu List */}
      <div className="space-y-3">
        <button className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between active:bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600"><User size={20} /></div>
            <span className="text-sm font-medium text-slate-700">个人信息</span>
          </div>
          <ChevronRight size={16} className="text-slate-400" />
        </button>
        
        <button className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between active:bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="bg-purple-50 p-2 rounded-lg text-purple-600"><Shield size={20} /></div>
            <span className="text-sm font-medium text-slate-700">安全设置</span>
          </div>
          <ChevronRight size={16} className="text-slate-400" />
        </button>

        <button className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between active:bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="bg-slate-50 p-2 rounded-lg text-slate-600"><Settings size={20} /></div>
            <span className="text-sm font-medium text-slate-700">通用设置</span>
          </div>
          <ChevronRight size={16} className="text-slate-400" />
        </button>
      </div>

      <button 
        onClick={() => navigate('/')}
        className="w-full p-4 text-center text-slate-600 font-medium text-sm bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
      >
        <Monitor size={16} /> 返回电脑端后台
      </button>

      <button className="w-full p-4 text-center text-red-500 font-medium text-sm bg-red-50 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
        <LogOut size={16} /> 退出登录
      </button>

      <p className="text-center text-xs text-slate-400 pt-4">
        公寓管家助手 v1.0.2
      </p>
    </div>
  );
};

export default MobileProfile;
