import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { UserPlus, ShieldCheck, Key, CheckSquare, Building2, User, Phone, Calendar, FileText, CreditCard, ChevronRight, Loader2 } from 'lucide-react';
import { Button, Input, Card, Modal, Select, Drawer, Badge } from '../components/UI';
import { Tenant, Property, Channel, Contract, Bill } from '../types';
import { api } from '../services/api';

const TenantList: React.FC = () => {
  const location = useLocation();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Related Data for displaying context
  const [properties, setProperties] = useState<Property[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  // Mocking related data for drawer temporarily, in real app fetch on open
  const [contracts, setContracts] = useState<Contract[]>([]); 
  const [bills, setBills] = useState<Bill[]>([]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewTenant, setViewTenant] = useState<Tenant | null>(null);
  const [step, setStep] = useState(1);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '', phone: '', idCard: '', propertyId: '', source: 'self', channelId: ''
  });

  // Fetch Data
  const fetchAllData = async () => {
      setLoading(true);
      try {
          const [tRes, pRes, cRes, ctRes, bRes] = await Promise.all([
              api.tenants.list(),
              api.properties.list(),
              // In phase 1, we still might lack a full ChannelService, so we might need to handle this
              // For now we will assume mocking or implement it. 
              // Since api.ts is updated, we assume we can fetch this or use basic context.
              // Let's assume api.properties.list gives us properties.
              // We'll mock channels/bills for now to focus on Tenant flow.
              Promise.resolve({data: [], success: true}), 
              api.contracts.list(),
              api.finance.listBills()
          ]);
          
          if(tRes.success) setTenants(tRes.data);
          if(pRes.success) setProperties(pRes.data);
          if(ctRes.success) setContracts(ctRes.data);
          if(bRes.success) setBills(bRes.data);
          
      } catch(e) {
          console.error("Error fetching tenant data", e);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      fetchAllData();
  }, []);

  // Handle auto-open if navigated from Property List
  useEffect(() => {
    const state = location.state as { action?: string, propertyId?: string } | null;
    if (state && state.action === 'add' && state.propertyId) {
      setFormData(prev => ({ ...prev, propertyId: state.propertyId || '' }));
      setIsAddModalOpen(true);
      setStep(1);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleAddTenant = async () => {
      // Validate
      if (!formData.name || !formData.propertyId) {
          alert('请填写完整信息');
          return;
      }

      const newTenantPartial: Partial<Tenant> = {
          name: formData.name,
          phone: formData.phone,
          idCard: formData.idCard,
          propertyId: formData.propertyId,
          entryDate: new Date().toISOString().split('T')[0],
          contractStatus: 'pending', 
          source: formData.source,
          channelId: formData.channelId
      };

      try {
          const res = await api.tenants.create(newTenantPartial);
          if (res.success) {
              setTenants([res.data, ...tenants]);
              setIsAddModalOpen(false);
              setStep(1);
              setFormData({ name: '', phone: '', idCard: '', propertyId: '', source: 'self', channelId: '' });
              alert('入住办理成功，租客已添加');
          }
      } catch (e) {
          alert("添加失败，请重试");
      }
  };

  if (loading) {
      return (
          <div className="p-8 text-center flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p className="text-slate-500">正在获取租客列表...</p>
          </div>
      );
  }

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">租客管理</h1>
        <Button 
          onClick={() => { setStep(1); setFormData({ name: '', phone: '', idCard: '', propertyId: '', source: 'self', channelId: '' }); setIsAddModalOpen(true); }}
          size="sm"
          className="whitespace-nowrap"
        >
          <UserPlus size={16} className="mr-1 sm:mr-2" /> <span className="hidden xs:inline">新增租客</span>
        </Button>
      </div>

      {/* Desktop Table View */}
      <Card className="overflow-hidden hidden md:block">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-slate-700">租客信息</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-700">关联房源</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-700">入住日期</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-700">来源/渠道</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-700">合同状态</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-700">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tenants.map(tenant => {
                // In a real app we would join this data in backend or lookup map
                const property = properties.find(p => p.id === tenant.propertyId);
                return (
                  <tr key={tenant.id} className="hover:bg-slate-50 animate-in fade-in">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{tenant.name}</div>
                      <div className="text-xs text-slate-500">{tenant.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {property?.community || tenant.propertyId}
                      <div className="text-xs text-slate-400">{property?.unitNumber}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{tenant.entryDate}</td>
                    <td className="px-6 py-4 text-sm">
                        {tenant.source === 'channel' ? (
                            <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-xs w-fit">
                                <Building2 size={10} /> 渠道推荐
                            </span>
                        ) : (
                            <span className="text-slate-500">自营渠道</span>
                        )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${tenant.contractStatus === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {tenant.contractStatus === 'active' ? '在租' : '待签署'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="ghost" onClick={() => setViewTenant(tenant)}>详情</Button>
                    </td>
                  </tr>
                );
            })}
            {tenants.length === 0 && (
                <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">暂无租客数据</td>
                </tr>
            )}
          </tbody>
        </table>
      </Card>

      {/* Mobile Card View */}
      <div className="block md:hidden space-y-3">
        {tenants.map(tenant => {
            const property = properties.find(p => p.id === tenant.propertyId);
            const visuals = {
                bg: tenant.contractStatus === 'active' ? 'bg-emerald-50' : 'bg-yellow-50',
                border: tenant.contractStatus === 'active' ? 'border-emerald-200' : 'border-yellow-200',
                text: tenant.contractStatus === 'active' ? 'text-emerald-700' : 'text-yellow-700'
            };
            
            return (
                <Card key={tenant.id} className={`p-4 ${visuals.bg} ${visuals.border} mobile-card`}>
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <div className="font-semibold text-base text-slate-900">{tenant.name}</div>
                            <div className="text-xs text-slate-500 mt-1">{tenant.phone}</div>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${visuals.text}`}>
                            {tenant.contractStatus === 'active' ? '在租' : '待签署'}
                        </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                            <span className="text-slate-400">房源:</span>
                            <div className="font-medium">{property?.community || '未知'}</div>
                            <div className="text-slate-400">{property?.unitNumber}</div>
                        </div>
                        <div>
                            <span className="text-slate-400">入住:</span>
                            <div className="font-medium">{tenant.entryDate}</div>
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-3">
                        <span className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-600">
                            {tenant.source === 'channel' ? '渠道推荐' : '自营渠道'}
                        </span>
                        <Button size="sm" variant="ghost" onClick={() => setViewTenant(tenant)}>详情</Button>
                    </div>
                </Card>
            );
        })}
        {tenants.length === 0 && (
            <Card className="p-8 text-center text-slate-400">暂无租客数据</Card>
        )}
      </div>

      {/* Tenant Detail Drawer */}
      <Drawer
        isOpen={!!viewTenant}
        onClose={() => setViewTenant(null)}
        title="租客档案"
        width="max-w-xl"
        className="mobile-drawer"
      >
        {viewTenant && (
            <div className="space-y-6">
                {/* Profile Header */}
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
                        {viewTenant.name[0]}
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between">
                            <h3 className="text-lg font-bold text-slate-900">{viewTenant.name}</h3>
                            <Badge color={viewTenant.contractStatus === 'active' ? 'green' : 'yellow'}>
                                {viewTenant.contractStatus === 'active' ? '在租' : '待签署'}
                            </Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 mt-2 text-xs sm:text-sm text-slate-600">
                            <div className="flex items-center gap-2"><Phone size={14} className="shrink-0"/> {viewTenant.phone}</div>
                            <div className="flex items-center gap-2"><CreditCard size={14} className="shrink-0"/> {viewTenant.idCard || '未实名'}</div>
                            <div className="flex items-center gap-2"><Calendar size={14} className="shrink-0"/> 入住: {viewTenant.entryDate}</div>
                        </div>
                    </div>
                </div>

                {/* Contract Info */}
                <div>
                    <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <FileText size={18} className="text-slate-500" /> 当前合同
                    </h4>
                    {contracts.find(c => c.tenantName === viewTenant.name) ? (
                        <div className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-colors cursor-pointer group">
                             <div className="flex justify-between items-center">
                                 <div>
                                     <p className="font-medium text-slate-900">
                                         {contracts.find(c => c.tenantName === viewTenant.name)?.propertyName}
                                     </p>
                                     <p className="text-xs text-slate-500 mt-1">
                                         {contracts.find(c => c.tenantName === viewTenant.name)?.startDate} 至 {contracts.find(c => c.tenantName === viewTenant.name)?.endDate}
                                     </p>
                                 </div>
                                 <ChevronRight className="text-slate-300 group-hover:text-blue-500" />
                             </div>
                        </div>
                    ) : (
                        <div className="p-4 bg-yellow-50 text-yellow-700 text-sm rounded-xl">
                            未找到关联的有效合同
                        </div>
                    )}
                </div>

                {/* Financial History */}
                <div>
                    <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <CreditCard size={18} className="text-slate-500" /> 财务记录
                    </h4>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                         <div className="bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 flex justify-between">
                             <span>最近账单</span>
                             <span>状态</span>
                         </div>
                         <div className="divide-y divide-slate-100">
                             {bills.filter(b => b.tenantName === viewTenant.name).map(bill => (
                                 <div key={bill.id} className="p-4 flex justify-between items-center">
                                     <div>
                                         <p className="text-sm font-medium text-slate-900">{bill.type === 'Rent' ? '房租' : bill.type}</p>
                                         <p className="text-xs text-slate-500">{bill.dueDate}</p>
                                     </div>
                                     <div className="text-right">
                                         <p className="text-sm font-bold text-slate-900">¥{bill.amount}</p>
                                         <span className={`text-[10px] ${bill.status === 'paid' ? 'text-green-600' : 'text-red-500'}`}>
                                             {bill.status === 'paid' ? '已支付' : '未支付'}
                                         </span>
                                     </div>
                                 </div>
                             ))}
                             {bills.filter(b => b.tenantName === viewTenant.name).length === 0 && (
                                 <div className="p-4 text-center text-sm text-slate-400">暂无账单记录</div>
                             )}
                         </div>
                    </div>
                </div>

                <div className="pt-4 flex gap-3">
                    <Button variant="danger" className="flex-1">办理退租</Button>
                    <Button variant="outline" className="flex-1">发送通知</Button>
                </div>
            </div>
        )}
      </Drawer>

      {/* Add Tenant Wizard Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="办理入住"
        footer={
          <>
            {step > 1 && <Button variant="secondary" onClick={() => setStep(s => s - 1)}>上一步</Button>}
            {step < 3 ? (
              <Button onClick={() => setStep(s => s + 1)}>下一步</Button>
            ) : (
              <Button onClick={handleAddTenant}>完成入住</Button>
            )}
          </>
        }
      >
        {/* Wizard Progress */}
        <div className="flex items-center gap-2 mb-8 text-sm px-4">
          <span className={`font-bold ${step >= 1 ? 'text-blue-600' : 'text-slate-400'}`}>1. 确认信息</span>
          <span className="text-slate-300">→</span>
          <span className={`font-bold ${step >= 2 ? 'text-blue-600' : 'text-slate-400'}`}>2. 交接清单</span>
          <span className="text-slate-300">→</span>
          <span className={`font-bold ${step >= 3 ? 'text-blue-600' : 'text-slate-400'}`}>3. 完成入住</span>
        </div>

        <div className="px-2">
            {step === 1 && (
            <div className="space-y-4 sm:space-y-5">
                <div className="bg-blue-50 p-3 sm:p-4 rounded-lg border border-blue-100 flex items-start gap-3">
                <ShieldCheck className="text-blue-600 mt-0.5 shrink-0 sm:size-5" size={18} />
                <div>
                    <p className="text-sm sm:text-base text-blue-800 font-medium">实名核验已开启</p>
                    <p className="text-xs sm:text-sm text-blue-600 mt-1">输入身份证号后，系统将自动核验租客身份真实性。</p>
                </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Input 
                        label="租客姓名" 
                        required
                        value={formData.name} 
                        placeholder="与身份证一致"
                        size="sm"
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                    <Input 
                        label="手机号" 
                        required
                        type="tel"
                        value={formData.phone} 
                        placeholder="11位手机号"
                        size="sm"
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                </div>

                <Input 
                    label="身份证号" 
                    required
                    value={formData.idCard} 
                    onChange={e => setFormData({...formData, idCard: e.target.value})}
                    placeholder="输入后自动脱敏 (110****1234)"
                    size="sm"
                />

                <Select 
                    label="关联房源 (仅展示待出租)" 
                    required
                    value={formData.propertyId}
                    onChange={e => setFormData({...formData, propertyId: e.target.value})}
                    options={properties
                        .filter(p => p.status === 'vacant' || p.id === formData.propertyId)
                        .map(p => ({ label: `${p.community} - ${p.unitNumber} (¥${p.price})`, value: p.id }))
                    }
                    size="sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Select 
                        label="获客来源"
                        value={formData.source}
                        onChange={e => setFormData({...formData, source: e.target.value})}
                        options={[
                            { label: '自营/上门', value: 'self' },
                            { label: '渠道推荐 (中介)', value: 'channel' },
                            { label: '老客转介绍', value: 'referral' }
                        ]}
                        size="sm"
                    />
                </div>
                
                <Input type="date" label="入住日期" defaultValue={new Date().toISOString().split('T')[0]} size="sm" />
            </div>
            )}

            {step === 2 && (
            <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <CheckSquare size={16} /> 水电抄表
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="电表读数 (度)" type="number" placeholder="请抄表后填写" />
                        <Input label="水表读数 (吨)" type="number" placeholder="请抄表后填写" />
                    </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <Key size={16} /> 钥匙与门禁
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                            <Input type="number" label="机械钥匙 (把)" defaultValue={2} className="text-center" />
                        </div>
                        <div className="flex items-center gap-3">
                            <Input type="number" label="门禁卡 (张)" defaultValue={1} className="text-center" />
                        </div>
                    </div>
                </div>
            </div>
            )}

            {step === 3 && (
            <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShieldCheck size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">即将完成!</h3>
                <p className="text-slate-500 mt-2">
                    点击“完成入住”后，租客信息将录入系统并生成待签署合同。
                </p>
            </div>
            )}
        </div>
      </Modal>
    </div>
  );
};

export default TenantList;