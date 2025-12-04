
import React, { useState } from 'react';
import { Search, Shield, Zap, Activity, Users, Building } from 'lucide-react';
import { Card, Button, Input, Badge } from '../components/UI';
import { mockMerchants } from '../services/mockData';
import { FeatureConfig } from '../types';

interface SaaSAdminProps {
  onUpdateFeatures: (features: FeatureConfig) => void;
}

const SaaSAdmin: React.FC<SaaSAdminProps> = ({ onUpdateFeatures }) => {
  const [merchants, setMerchants] = useState(mockMerchants);
  // Simulating "current merchant" as the first one for demo purposes
  const [selectedMerchantId, setSelectedMerchantId] = useState(merchants[0].id);

  const handleFeatureToggle = (merchantId: string, feature: keyof FeatureConfig) => {
    const updatedMerchants = merchants.map(m => {
      if (m.id === merchantId) {
        const newFeatures = { ...m.features, [feature]: !m.features[feature] };
        // If this is the currently "active" merchant simulation, update the app state
        if (m.id === selectedMerchantId) {
            onUpdateFeatures(newFeatures);
        }
        return { ...m, features: newFeatures };
      }
      return m;
    });
    setMerchants(updatedMerchants);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">平台商户管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理入驻商家的权益、功能开关及资源配额</p>
        </div>
        <div className="flex gap-3">
            <Button variant="outline">导出数据</Button>
            <Button>+ 新增商户</Button>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-4 flex items-center gap-4">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                  <Building size={24} />
              </div>
              <div>
                  <p className="text-sm text-slate-500">入驻商家</p>
                  <p className="text-xl font-bold text-slate-900">128 家</p>
              </div>
          </Card>
          <Card className="p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                  <Users size={24} />
              </div>
              <div>
                  <p className="text-sm text-slate-500">管理房源总数</p>
                  <p className="text-xl font-bold text-slate-900">12,450 间</p>
              </div>
          </Card>
          <Card className="p-4 flex items-center gap-4">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                  <Zap size={24} />
              </div>
              <div>
                  <p className="text-sm text-slate-500">本月活跃</p>
                  <p className="text-xl font-bold text-slate-900">98.5%</p>
              </div>
          </Card>
          <Card className="p-4 flex items-center gap-4">
              <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
                  <Activity size={24} />
              </div>
              <div>
                  <p className="text-sm text-slate-500">系统负载</p>
                  <p className="text-xl font-bold text-slate-900">正常</p>
              </div>
          </Card>
      </div>

      <Card>
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <div className="relative w-64">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <Input placeholder="搜索商户名称/ID..." className="pl-10" />
            </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
            <tr>
              <th className="px-6 py-4">商户名称</th>
              <th className="px-6 py-4">订阅方案</th>
              <th className="px-6 py-4">房源配额</th>
              <th className="px-6 py-4">功能模块开关 (实时生效)</th>
              <th className="px-6 py-4">状态</th>
              <th className="px-6 py-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {merchants.map(merchant => (
              <tr key={merchant.id} className={`hover:bg-slate-50 ${selectedMerchantId === merchant.id ? 'bg-blue-50/50' : ''}`}>
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-900 flex items-center gap-2">
                    {merchant.name}
                    {selectedMerchantId === merchant.id && <span className="text-[10px] bg-blue-100 text-blue-600 px-1 rounded">当前演示</span>}
                  </div>
                  <div className="text-xs text-slate-500">ID: {merchant.id} | 到期: {merchant.expiryDate}</div>
                </td>
                <td className="px-6 py-4">
                    <Badge color={merchant.plan === 'flagship' ? 'purple' : merchant.plan === 'pro' ? 'blue' : 'gray'}>
                        {merchant.plan === 'flagship' ? '旗舰版' : merchant.plan === 'pro' ? '专业版' : '基础版'}
                    </Badge>
                </td>
                <td className="px-6 py-4 text-sm">
                    <span className="font-medium">{merchant.propertyCount}</span> / <span className="text-slate-500">{merchant.propertyLimit}</span>
                </td>
                <td className="px-6 py-4">
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <div className={`w-9 h-5 rounded-full p-1 transition-colors ${merchant.features.marketing ? 'bg-green-500' : 'bg-slate-300'}`}
                                 onClick={() => handleFeatureToggle(merchant.id, 'marketing')}>
                                <div className={`bg-white w-3 h-3 rounded-full shadow-sm transform transition-transform ${merchant.features.marketing ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                            <span className="text-xs text-slate-600">营销推广</span>
                        </label>
                        
                        <label className="flex items-center gap-2 cursor-pointer">
                            <div className={`w-9 h-5 rounded-full p-1 transition-colors ${merchant.features.channels_external ? 'bg-green-500' : 'bg-slate-300'}`}
                                 onClick={() => handleFeatureToggle(merchant.id, 'channels_external')}>
                                <div className={`bg-white w-3 h-3 rounded-full shadow-sm transform transition-transform ${merchant.features.channels_external ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                            <span className="text-xs text-slate-600">渠道分销</span>
                        </label>
                    </div>
                </td>
                <td className="px-6 py-4">
                   <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${merchant.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                       <span className={`w-1.5 h-1.5 rounded-full ${merchant.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                       {merchant.status === 'active' ? '正常' : '停用'}
                   </span>
                </td>
                <td className="px-6 py-4 text-right">
                   <Button size="sm" variant="ghost" onClick={() => setSelectedMerchantId(merchant.id)}>
                       模拟登录
                   </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export default SaaSAdmin;
