
import React, { useState, useEffect } from 'react';
import { FileText, Download, Send, Clock, AlertCircle, CheckCircle, Plus, Edit3, Trash2, Home, User, Loader2, PenTool, Stamp, RefreshCw, Code, Save, Eye, Layout } from 'lucide-react';
import { Card, Button, Badge, Input, Drawer, Modal, Select } from '../components/UI';
import { Contract, Property, Tenant } from '../types';
import { api } from '../services/api';

const ContractList: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'active' | 'expired'>('all');
  const [isTemplateDrawerOpen, setIsTemplateDrawerOpen] = useState(false);
  const [viewContract, setViewContract] = useState<Contract | null>(null);

  // Async Data State
  const [isLoading, setIsLoading] = useState(true);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  // --- Template Editor State ---
  const [templates, setTemplates] = useState([
      { id: 'tpl_1', name: '标准住宅租赁合同 (2023版)', content: '甲方：{{owner_name}}\n乙方：{{tenant_name}}\n\n根据《中华人民共和国民法典》及有关规定，甲、乙双方在自愿、平等、互利的基础上...\n\n第一条 房屋基本情况\n房屋坐落于 {{property_address}}，户型为 {{property_type}}。\n\n第二条 租赁期限\n租期共 {{duration}} 个月，自 {{start_date}} 起。\n\n第三条 租金及押金\n每月租金为人民币 {{rent_amount}} 元，押金为 {{deposit_amount}} 元。' },
      { id: 'tpl_2', name: '商业店铺租赁合同', content: '甲方：{{owner_name}}\n乙方：{{tenant_name}}\n\n...' }
  ]);
  const [editingTemplateId, setEditingTemplateId] = useState('tpl_1');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const currentTemplate = templates.find(t => t.id === editingTemplateId);

  // --- Create Contract State ---
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createStep, setCreateStep] = useState(1);

  // Form Data
  const [contractForm, setContractForm] = useState({
      // Selection Mode
      isNewProperty: false,
      isNewTenant: false,
      
      // Selections
      selectedPropertyId: '',
      selectedTenantId: '',

      // New Property Data
      newPropCommunity: '',
      newPropUnit: '',
      newPropPrice: '',

      // New Tenant Data
      newTenantName: '',
      newTenantPhone: '',
      newTenantIdCard: '',

      // Contract Terms
      startDate: new Date().toISOString().split('T')[0],
      duration: '12',
      rentAmount: '',
      depositType: '1_3'
  });

  // --- Fetch Data ---
  const fetchData = async () => {
      setIsLoading(true);
      try {
          const [cRes, pRes, tRes] = await Promise.all([
              api.contracts.list(),
              api.properties.list(),
              api.tenants.list()
          ]);
          if (cRes.success) setContracts(cRes.data);
          if (pRes.success) setProperties(pRes.data);
          if (tRes.success) setTenants(tRes.data);
      } catch (error) {
          console.error("Failed to load contract data");
      } finally {
          setIsLoading(false);
      }
  };

  useEffect(() => {
      fetchData();
  }, []);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active': return { label: '已生效', color: 'green', icon: CheckCircle };
      case 'pending': return { label: '签署中', color: 'blue', icon: PenTool };
      case 'rejected': return { label: '已拒签', color: 'red', icon: AlertCircle };
      case 'expired': return { label: '已到期', color: 'gray', icon: FileText };
      default: return { label: status, color: 'gray', icon: FileText };
    }
  };

  const filteredContracts = contracts.filter(c => activeTab === 'all' || c.status === activeTab);

  // --- Handlers ---
  const handleNextStep = () => {
      // Validation Step 1
      if (createStep === 1) {
          if (contractForm.isNewProperty) {
              if (!contractForm.newPropCommunity || !contractForm.newPropUnit || !contractForm.newPropPrice) return alert("请填写完整的新房源信息");
          } else {
              if (!contractForm.selectedPropertyId) return alert("请选择房源");
          }

          if (contractForm.isNewTenant) {
              if (!contractForm.newTenantName || !contractForm.newTenantPhone) return alert("请填写完整的新租客信息");
          } else {
              if (!contractForm.selectedTenantId) return alert("请选择租客");
          }
      }
      setCreateStep(createStep + 1);
  };

  const handleSubmitContract = async () => {
      setIsSubmitting(true);
      
      // 1. Resolve Property Name
      let finalPropName = '';
      if (contractForm.isNewProperty) {
          finalPropName = `${contractForm.newPropCommunity} ${contractForm.newPropUnit}`;
      } else {
          const p = properties.find(p => p.id === contractForm.selectedPropertyId);
          finalPropName = p ? `${p.community} ${p.unitNumber}` : '未知房源';
      }

      // 2. Resolve Tenant Name
      let finalTenantName = '';
      if (contractForm.isNewTenant) {
          finalTenantName = contractForm.newTenantName;
      } else {
          const t = tenants.find(t => t.id === contractForm.selectedTenantId);
          finalTenantName = t ? t.name : '未知租客';
      }

      // 3. Create Contract Object
      const newContractData: Partial<Contract> = {
          tenantName: finalTenantName,
          propertyName: finalPropName,
          status: 'pending',
          startDate: contractForm.startDate,
          endDate: new Date(new Date(contractForm.startDate).setFullYear(new Date(contractForm.startDate).getFullYear() + 1)).toISOString().split('T')[0]
      };

      try {
          const res = await api.contracts.create(newContractData);
          if (res.success) {
              await api.contracts.initiateSignFlow(res.data.id);
              setContracts([res.data, ...contracts]);
              setIsCreateModalOpen(false);
              setCreateStep(1);
              alert("电子合同已生成并发送短信给租客！");
          }
      } catch (e) {
          alert("创建失败，请重试");
      } finally {
          setIsSubmitting(false);
      }
  };

  const refreshStatus = async (id: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      setRefreshingId(id);
      try {
          const res = await api.contracts.checkSignStatus(id);
          if (res.success) {
              const updatedStatus = res.data;
              const newStatus = updatedStatus.step === 'complete' ? 'active' : 'pending';
              
              setContracts(prev => prev.map(c => 
                  c.id === id 
                  ? { ...c, signStatus: updatedStatus, status: newStatus as any } 
                  : c
              ));
              
              // Also update viewContract if it's open
              if (viewContract?.id === id) {
                  setViewContract(prev => prev ? ({ ...prev, signStatus: updatedStatus, status: newStatus as any }) : null);
              }
          }
      } catch (err) {
          console.error("Failed to sync status");
      } finally {
          setRefreshingId(null);
      }
  };

  const insertVariable = (v: string) => {
      if (!currentTemplate) return;
      const newContent = currentTemplate.content + ` {{${v}}} `;
      setTemplates(templates.map(t => t.id === editingTemplateId ? { ...t, content: newContent } : t));
  };

  const getPreviewContent = (content: string) => {
      // Mock replacement
      return content
        .replace(/{{owner_name}}/g, '寓见未来公寓')
        .replace(/{{tenant_name}}/g, '张三 (预览)')
        .replace(/{{property_address}}/g, '北京市朝阳区阳光花园3-2-101')
        .replace(/{{property_type}}/g, '两室一厅')
        .replace(/{{duration}}/g, '12')
        .replace(/{{start_date}}/g, '2023年11月01日')
        .replace(/{{rent_amount}}/g, '4500')
        .replace(/{{deposit_amount}}/g, '4500');
  };

  if (isLoading) {
      return (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p>正在加载合同数据...</p>
          </div>
      );
  }

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">合同管理</h1>
        <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="secondary" onClick={() => setIsTemplateDrawerOpen(true)} size="sm" className="flex-1 sm:flex-none">
                <Code size={16} className="mr-1 sm:mr-2" /> <span className="hidden xs:inline">合同模版</span>
            </Button>
            <Button onClick={() => setIsCreateModalOpen(true)} size="sm" className="flex-1 sm:flex-none">
                <Plus size={16} className="mr-1 sm:mr-2" /> <span className="hidden xs:inline">发起签约</span>
            </Button>
        </div>
      </div>

      {/* Desktop Table View */}
      <Card className="overflow-hidden hidden md:block">
        {/* Tabs & Search */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {[
              { id: 'all', label: '全部合同' },
              { id: 'active', label: '已生效' },
              { id: 'pending', label: '签署中' },
              { id: 'expired', label: '已到期' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="w-full md:w-64">
            <Input placeholder="搜索租客姓名或房源..." />
          </div>
        </div>

        {/* List */}
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
            <tr>
              <th className="px-6 py-4">合同编号</th>
              <th className="px-6 py-4">房源信息</th>
              <th className="px-6 py-4">租客</th>
              <th className="px-6 py-4">签署进度</th>
              <th className="px-6 py-4">状态</th>
              <th className="px-6 py-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredContracts.map(contract => {
              const status = getStatusConfig(contract.status);
              const StatusIcon = status.icon;
              return (
                <tr key={contract.id} className="hover:bg-slate-50 transition-colors animate-in fade-in cursor-pointer" onClick={() => setViewContract(contract)}>
                  <td className="px-6 py-4 font-mono text-sm text-slate-600">{contract.id}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{contract.propertyName}</td>
                  <td className="px-6 py-4 text-slate-600">{contract.tenantName}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                     {contract.signStatus ? (
                         <div className="flex items-center gap-2 text-xs">
                             <div className={`w-2 h-2 rounded-full ${contract.signStatus.step === 'complete' ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></div>
                             {contract.signStatus.step === 'sent' && '已发送邀请'}
                             {contract.signStatus.step === 'viewed' && '租客已查看'}
                             {contract.signStatus.step === 'signed_tenant' && '租客已签字'}
                             {contract.signStatus.step === 'sealed' && '平台盖章中'}
                             {contract.signStatus.step === 'complete' && '签署完成'}
                         </div>
                     ) : (
                         <span className="text-xs text-gray-400">线下合同</span>
                     )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge color={status.color as any} className="pl-1 pr-2 py-1 gap-1">
                      <StatusIcon size={12} />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {contract.status === 'pending' ? (
                        <Button 
                            size="sm" 
                            variant="primary" 
                            isLoading={refreshingId === contract.id}
                            onClick={(e) => refreshStatus(contract.id, e)}
                        >
                          <RefreshCw size={14} className="mr-1" /> 刷新
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={(e) => {e.stopPropagation(); alert('下载PDF')}}>
                          <Download size={14} className="mr-1" /> 下载
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredContracts.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  暂无相关合同数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      {/* Mobile Card View */}
      <div className="block md:hidden space-y-3">
        {/* Mobile Tabs & Search */}
        <div className="flex flex-col gap-3">
          <div className="flex overflow-x-auto pb-2">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {[
                { id: 'all', label: '全部' },
                { id: 'active', label: '已生效' },
                { id: 'pending', label: '签署中' },
                { id: 'expired', label: '已到期' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                    activeTab === tab.id 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="w-full">
            <Input placeholder="搜索租客或房源..." size="sm" />
          </div>
        </div>

        {/* Mobile Contract Cards */}
        {filteredContracts.map(contract => {
          const status = getStatusConfig(contract.status);
          const StatusIcon = status.icon;
          const visuals = {
            bg: status.color === 'green' ? 'bg-emerald-50' : 
                status.color === 'blue' ? 'bg-blue-50' : 
                status.color === 'red' ? 'bg-red-50' : 'bg-gray-50',
            border: status.color === 'green' ? 'border-emerald-200' : 
                    status.color === 'blue' ? 'border-blue-200' : 
                    status.color === 'red' ? 'border-red-200' : 'border-gray-200'
          };
          
          return (
            <Card key={contract.id} className={`p-3 ${visuals.bg} ${visuals.border} mobile-card cursor-pointer`} onClick={() => setViewContract(contract)}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="font-semibold text-sm text-slate-900 truncate">{contract.propertyName}</div>
                  <div className="text-xs text-slate-500 mt-1 truncate">{contract.tenantName}</div>
                </div>
                <Badge color={status.color as any} className="pl-1 pr-2 py-0.5 gap-1 text-xs">
                  <StatusIcon size={10} />
                  {status.label}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div>
                  <span className="text-slate-400">合同号:</span>
                  <div className="font-mono font-medium truncate">{contract.id}</div>
                </div>
                <div>
                  <span className="text-slate-400">进度:</span>
                  <div className="font-medium">
                    {contract.signStatus ? (
                      <div className="flex items-center gap-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${contract.signStatus.step === 'complete' ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></div>
                        {contract.signStatus.step === 'sent' && '已发送'}
                        {contract.signStatus.step === 'viewed' && '已查看'}
                        {contract.signStatus.step === 'signed_tenant' && '已签字'}
                        {contract.signStatus.step === 'sealed' && '盖章中'}
                        {contract.signStatus.step === 'complete' && '已完成'}
                      </div>
                    ) : (
                      '线下合同'
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-3">
                <div className="text-xs text-slate-400">起租: {contract.startDate}</div>
                <div className="flex gap-1">
                  {contract.status === 'pending' ? (
                    <Button 
                      size="sm" 
                      variant="primary" 
                      isLoading={refreshingId === contract.id}
                      onClick={(e) => {e.stopPropagation(); refreshStatus(contract.id, e);}}
                      className="text-xs px-2 py-1"
                    >
                      <RefreshCw size={12} className="mr-0.5" /> 刷新
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={(e) => {e.stopPropagation(); alert('下载PDF')}} className="text-xs px-2 py-1">
                      <Download size={12} className="mr-0.5" /> 下载
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
        
        {filteredContracts.length === 0 && (
          <Card className="p-8 text-center text-slate-400">暂无相关合同数据</Card>
        )}
      </div>

      {/* --- Template Editor Drawer --- */}
      <Drawer
        isOpen={isTemplateDrawerOpen}
        onClose={() => setIsTemplateDrawerOpen(false)}
        title="合同条款模版管理"
        width="max-w-3xl"
        className="mobile-drawer"
      >
          <div className="h-full flex flex-col space-y-4">
              <div className="flex gap-2 overflow-x-auto pb-2">
                  {templates.map(t => (
                      <button
                        key={t.id}
                        onClick={() => setEditingTemplateId(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-sm border whitespace-nowrap ${editingTemplateId === t.id ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-600'}`}
                      >
                          {t.name}
                      </button>
                  ))}
                  <button className="px-3 py-1.5 rounded-lg text-sm border border-dashed border-slate-300 text-slate-400 hover:text-blue-500 hover:border-blue-300">
                      + 新增模版
                  </button>
              </div>

              {currentTemplate && (
                  <div className="flex-1 flex flex-col gap-4">
                      <div className="flex justify-between items-center">
                          <div className="text-xs text-slate-500">
                              {isPreviewMode ? '预览模式：变量已替换为示例数据' : '编辑模式：点击下方变量插入光标处'}
                          </div>
                          <div className="bg-slate-100 p-1 rounded-lg flex text-xs font-bold">
                              <button 
                                onClick={() => setIsPreviewMode(false)}
                                className={`px-3 py-1 rounded flex items-center gap-1 transition-all ${!isPreviewMode ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
                              >
                                  <Layout size={14} /> 编辑
                              </button>
                              <button 
                                onClick={() => setIsPreviewMode(true)}
                                className={`px-3 py-1 rounded flex items-center gap-1 transition-all ${isPreviewMode ? 'bg-white shadow text-purple-600' : 'text-slate-500'}`}
                              >
                                  <Eye size={14} /> 预览
                              </button>
                          </div>
                      </div>

                      {!isPreviewMode && (
                          <div className="flex flex-wrap gap-2">
                              {['tenant_name', 'owner_name', 'property_address', 'rent_amount', 'start_date', 'duration'].map(v => (
                                  <button 
                                    key={v} 
                                    onClick={() => insertVariable(v)}
                                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-xs font-mono text-slate-600 border border-slate-200"
                                  >
                                      {`{{${v}}}`}
                                  </button>
                              ))}
                          </div>
                      )}

                      <div className="flex-1 relative">
                          {isPreviewMode ? (
                              <div className="w-full h-full border border-slate-300 rounded-xl p-6 bg-slate-50 overflow-y-auto font-serif whitespace-pre-wrap text-slate-800 leading-relaxed">
                                  {getPreviewContent(currentTemplate.content)}
                              </div>
                          ) : (
                              <textarea 
                                  className="w-full h-full border border-slate-300 rounded-xl p-4 font-mono text-sm leading-relaxed focus:ring-2 focus:ring-blue-200 outline-none resize-none"
                                  value={currentTemplate.content}
                                  onChange={(e) => {
                                      const val = e.target.value;
                                      setTemplates(templates.map(t => t.id === editingTemplateId ? { ...t, content: val } : t));
                                  }}
                              />
                          )}
                      </div>
                      
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                          <Button variant="outline" onClick={() => setIsTemplateDrawerOpen(false)}>取消</Button>
                          <Button onClick={() => { setIsTemplateDrawerOpen(false); alert('模版已保存'); }}>
                              <Save size={16} className="mr-2" /> 保存模版
                          </Button>
                      </div>
                  </div>
              )}
          </div>
      </Drawer>

      {/* --- Create Contract Modal (Existing code) --- */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="发起新合同"
        footer={
            <div className="flex justify-between w-full">
                {createStep > 1 ? (
                    <Button variant="secondary" onClick={() => setCreateStep(createStep - 1)}>上一步</Button>
                ) : <div />}
                
                <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>取消</Button>
                    {createStep < 3 ? (
                        <Button onClick={handleNextStep}>下一步</Button>
                    ) : (
                        <Button onClick={handleSubmitContract} isLoading={isSubmitting} className="bg-purple-600 hover:bg-purple-700">发送签约邀请</Button>
                    )}
                </div>
            </div>
        }
      >
        <div className="py-2 space-y-6">
            {/* Step Indicator */}
            <div className="flex items-center justify-between px-8 text-sm">
                <div className={`flex flex-col items-center gap-1 ${createStep >= 1 ? 'text-blue-600' : 'text-slate-400'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${createStep >= 1 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>1</div>
                    <span>对象选择</span>
                </div>
                <div className="flex-1 h-px bg-slate-200 mx-4" />
                <div className={`flex flex-col items-center gap-1 ${createStep >= 2 ? 'text-blue-600' : 'text-slate-400'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${createStep >= 2 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>2</div>
                    <span>合同条款</span>
                </div>
                <div className="flex-1 h-px bg-slate-200 mx-4" />
                <div className={`flex flex-col items-center gap-1 ${createStep >= 3 ? 'text-blue-600' : 'text-slate-400'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${createStep >= 3 ? 'border-blue-600 bg-blue-50' : 'border-slate-300'}`}>3</div>
                    <span>预览发送</span>
                </div>
            </div>

            {/* Step 1 Content */}
            {createStep === 1 && (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-200">
                    {/* Property Section */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                <Home size={18} className="text-blue-500" /> 签约房源
                            </h3>
                            <button 
                                onClick={() => setContractForm({...contractForm, isNewProperty: !contractForm.isNewProperty})}
                                className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1"
                            >
                                {contractForm.isNewProperty ? '取消新增' : '+ 录入新房源'}
                            </button>
                        </div>
                        
                        {!contractForm.isNewProperty ? (
                            <Select 
                                label="选择已有房源"
                                value={contractForm.selectedPropertyId}
                                onChange={e => {
                                    const p = properties.find(p => p.id === e.target.value);
                                    setContractForm({...contractForm, selectedPropertyId: e.target.value, rentAmount: p?.price.toString() || ''});
                                }}
                                options={[
                                    { label: '请选择房源', value: '' },
                                    ...properties.map(p => ({
                                        label: `${p.community} ${p.unitNumber} (¥${p.price}) - ${p.status === 'vacant' ? '空置' : '在租'}`,
                                        value: p.id
                                    }))
                                ]}
                            />
                        ) : (
                            <div className="grid grid-cols-2 gap-4 animate-in fade-in">
                                <Input 
                                    label="小区名称" 
                                    placeholder="如: 阳光花园" 
                                    value={contractForm.newPropCommunity}
                                    onChange={e => setContractForm({...contractForm, newPropCommunity: e.target.value})}
                                />
                                <Input 
                                    label="门牌号" 
                                    placeholder="如: 3-101" 
                                    value={contractForm.newPropUnit}
                                    onChange={e => setContractForm({...contractForm, newPropUnit: e.target.value})}
                                />
                                <div className="col-span-2">
                                    <Input 
                                        label="预设租金 (元/月)" 
                                        type="number"
                                        value={contractForm.newPropPrice}
                                        onChange={e => setContractForm({...contractForm, newPropPrice: e.target.value, rentAmount: e.target.value})}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Tenant Section */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                <User size={18} className="text-orange-500" /> 签约租客
                            </h3>
                            <button 
                                onClick={() => setContractForm({...contractForm, isNewTenant: !contractForm.isNewTenant})}
                                className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1"
                            >
                                {contractForm.isNewTenant ? '取消新增' : '+ 录入新租客'}
                            </button>
                        </div>

                        {!contractForm.isNewTenant ? (
                            <Select 
                                label="选择已有租客"
                                value={contractForm.selectedTenantId}
                                onChange={e => setContractForm({...contractForm, selectedTenantId: e.target.value})}
                                options={[
                                    { label: '请选择租客', value: '' },
                                    ...tenants.map(t => ({ label: `${t.name} (${t.phone})`, value: t.id }))
                                ]}
                            />
                        ) : (
                            <div className="space-y-4 animate-in fade-in">
                                <div className="grid grid-cols-2 gap-4">
                                    <Input 
                                        label="姓名" 
                                        placeholder="真实姓名"
                                        value={contractForm.newTenantName}
                                        onChange={e => setContractForm({...contractForm, newTenantName: e.target.value})}
                                    />
                                    <Input 
                                        label="手机号" 
                                        placeholder="11位手机号"
                                        value={contractForm.newTenantPhone}
                                        onChange={e => setContractForm({...contractForm, newTenantPhone: e.target.value})}
                                    />
                                </div>
                                <Input 
                                    label="身份证号" 
                                    placeholder="选填，签约时可补录"
                                    value={contractForm.newTenantIdCard}
                                    onChange={e => setContractForm({...contractForm, newTenantIdCard: e.target.value})}
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Step 2 Content */}
            {createStep === 2 && (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-200">
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label="起租日期" 
                            type="date" 
                            value={contractForm.startDate}
                            onChange={e => setContractForm({...contractForm, startDate: e.target.value})}
                        />
                        <Select 
                            label="租期时长"
                            value={contractForm.duration}
                            onChange={e => setContractForm({...contractForm, duration: e.target.value})}
                            options={[
                                { label: '1 年', value: '12' },
                                { label: '2 年', value: '24' },
                                { label: '6 个月', value: '6' },
                                { label: '3 个月', value: '3' },
                            ]}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-1">
                             <Input 
                                label="月租金 (元)" 
                                type="number"
                                value={contractForm.rentAmount}
                                onChange={e => setContractForm({...contractForm, rentAmount: e.target.value})}
                             />
                         </div>
                         <div className="space-y-1">
                             <Select 
                                label="押金方式"
                                value={contractForm.depositType}
                                onChange={e => setContractForm({...contractForm, depositType: e.target.value})}
                                options={[
                                    { label: '押一付三', value: '1_3' },
                                    { label: '押一付一', value: '1_1' },
                                    { label: '押二付一', value: '2_1' },
                                ]}
                             />
                         </div>
                    </div>
                </div>
            )}

            {/* Step 3 Content */}
            {createStep === 3 && (
                <div className="space-y-6 text-center py-4 animate-in slide-in-from-right-4 duration-200">
                    <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto">
                        <FileText size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">合同已就绪</h3>
                        <p className="text-slate-500 mt-2 text-sm px-8">
                            系统将生成电子合同链接，通过短信发送给 
                            <span className="font-bold text-slate-900 mx-1">
                                {contractForm.isNewTenant ? contractForm.newTenantName : tenants.find(t=>t.id===contractForm.selectedTenantId)?.name}
                            </span>
                        </p>
                    </div>

                    <Card className="text-left p-4 bg-slate-50 border-slate-200 mx-auto max-w-sm">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-500">房源:</span>
                            <span className="font-medium">
                                {contractForm.isNewProperty 
                                    ? `${contractForm.newPropCommunity} ${contractForm.newPropUnit}` 
                                    : (() => {
                                        const p = properties.find(x => x.id === contractForm.selectedPropertyId);
                                        return p ? `${p.community} ${p.unitNumber}` : '';
                                    })()
                                }
                            </span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-500">租期:</span>
                            <span className="font-medium">{contractForm.startDate} 起 ({contractForm.duration}个月)</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">租金:</span>
                            <span className="font-bold text-blue-600">¥{contractForm.rentAmount}/月</span>
                        </div>
                    </Card>
                </div>
            )}
        </div>
      </Modal>

      {/* Contract Detail Drawer */}
      <Drawer 
        isOpen={!!viewContract} 
        onClose={() => setViewContract(null)} 
        title="合同详情"
      >
        {viewContract && (
            <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                    <div>
                        <p className="text-xs text-slate-500">合同状态</p>
                        <Badge color={getStatusConfig(viewContract.status).color as any}>
                            {getStatusConfig(viewContract.status).label}
                        </Badge>
                    </div>
                    <div className="text-right">
                         <p className="text-xs text-slate-500">签约时间</p>
                         <p className="font-medium text-slate-900">{viewContract.startDate}</p>
                    </div>
                </div>
                
                {/* Refresh Action for Pending Contracts */}
                {viewContract.status === 'pending' && (
                    <Button 
                        variant="secondary" 
                        className="w-full justify-center" 
                        onClick={() => refreshStatus(viewContract.id)}
                        isLoading={refreshingId === viewContract.id}
                    >
                        <RefreshCw size={16} className="mr-2" /> 同步最新签署状态
                    </Button>
                )}

                {/* E-Sign Progress Visualization */}
                {viewContract.signStatus && (
                    <div className="p-4 border border-slate-100 rounded-xl">
                         <h3 className="font-bold text-slate-900 mb-4 text-sm">签署流程进度</h3>
                         <div className="relative flex flex-col gap-4 pl-4 border-l-2 border-slate-100">
                             {[
                                 { id: 'sent', label: '发起签约', date: viewContract.startDate },
                                 { id: 'viewed', label: '租客已查看', date: '2023-10-25 14:00' },
                                 { id: 'signed_tenant', label: '租客已签署', date: viewContract.signStatus.tenantSignTime || '等待中...' },
                                 { id: 'sealed', label: '平台自动盖章', date: viewContract.signStatus.sealTime || '等待中...' },
                                 { id: 'complete', label: '签署完成, 合同生效', date: viewContract.signStatus.sealTime }
                             ].map((step, idx) => {
                                 // Determine active step based on current status
                                 const statusOrder = ['sent', 'viewed', 'signed_tenant', 'sealed', 'complete'];
                                 const currentStatusIdx = statusOrder.indexOf(viewContract.signStatus!.step);
                                 const isCompleted = currentStatusIdx >= idx;
                                 
                                 return (
                                     <div key={idx} className="relative">
                                         <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white transition-all ${
                                             isCompleted ? 'bg-blue-600 ring-2 ring-blue-100' : 'bg-slate-300'
                                         }`}></div>
                                         <p className={`text-sm font-medium ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>{step.label}</p>
                                         {isCompleted && step.date && !step.date.includes('等待') && (
                                             <p className="text-xs text-slate-400">{step.date}</p>
                                         )}
                                     </div>
                                 )
                             })}
                         </div>
                    </div>
                )}

                <div>
                    <h3 className="font-bold text-slate-900 mb-2">合同预览</h3>
                    <div className="border border-slate-200 rounded-xl overflow-hidden h-64 bg-slate-100 flex flex-col items-center justify-center relative group cursor-pointer hover:bg-slate-200 transition-colors">
                         <FileText size={32} className="text-slate-300 mb-2" />
                         <p className="text-slate-500 text-sm">点击预览 PDF</p>
                         {viewContract.status === 'active' && (
                             <div className="absolute bottom-4 right-4 opacity-50 rotate-[-15deg]">
                                 <Stamp size={64} className="text-red-600" />
                             </div>
                         )}
                    </div>
                </div>
                
                <div className="pt-4 flex gap-2">
                    <Button className="flex-1">下载 PDF</Button>
                </div>
            </div>
        )}
      </Drawer>
    </div>
  );
};

export default ContractList;
