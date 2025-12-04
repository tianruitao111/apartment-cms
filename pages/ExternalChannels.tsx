
import React, { useState } from 'react';
import { Building2, Users, UserPlus, MoreHorizontal, TrendingUp, DollarSign, BarChart3, Phone, Briefcase, Edit3, Trash2, ArrowLeft, Smartphone, BellRing, QrCode, ToggleLeft, ToggleRight, CreditCard, Settings2, ShieldCheck, AlertCircle } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select } from '../components/UI';
import { mockChannels, mockChannelAgents } from '../services/mockData';
import { Channel, ChannelAgent } from '../types';

const ExternalChannels: React.FC = () => {
  const [channelView, setChannelView] = useState<'list' | 'detail'>('list');
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [isAddChannelOpen, setIsAddChannelOpen] = useState(false);
  const [channels, setChannels] = useState<Channel[]>(mockChannels);
  
  // Batch Commission State
  const [isBatchCommissionOpen, setIsBatchCommissionOpen] = useState(false);
  const [batchCommissionRate, setBatchCommissionRate] = useState<number>(35);

  // New Channel Form State
  const [newChannelForm, setNewChannelForm] = useState({
      name: '',
      type: 'company',
      phone: '',
      commissionRate: 50,
      bankName: '',
      accountName: '',
      accountNumber: '',
      settlementMode: 'company' as 'company' | 'agent',
      adminName: '',
      adminPhone: ''
  });
  
  // Agent Management State
  const [channelAgents, setChannelAgents] = useState<ChannelAgent[]>(mockChannelAgents);
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', phone: '', position: '经纪人' });
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [bindingAgentId, setBindingAgentId] = useState<string | null>(null);

  // Stats
  const totalCommission = channels.reduce((sum, c) => sum + c.totalCommissionPaid, 0);
  const totalReferrals = channels.reduce((sum, c) => sum + c.totalReferrals, 0);

  const handleAddChannel = () => {
      if (newChannelForm.type === 'company' && !newChannelForm.adminPhone) {
          alert("请填写管理员手机号，用于开通渠道管理后台账号");
          return;
      }

      const newChannel: Channel = {
          id: `CH-${Date.now()}`,
          name: newChannelForm.name,
          type: newChannelForm.type as any,
          phone: newChannelForm.phone,
          commissionRate: newChannelForm.commissionRate,
          totalReferrals: 0,
          totalCommissionPaid: 0,
          status: 'active',
          settlementMode: newChannelForm.settlementMode,
          adminName: newChannelForm.adminName,
          adminPhone: newChannelForm.adminPhone,
          paymentInfo: {
              bankName: newChannelForm.bankName,
              accountName: newChannelForm.accountName,
              accountNumber: newChannelForm.accountNumber
          }
      };
      setChannels([...channels, newChannel]);
      
      // If it's a company with admin, auto-create the admin agent
      if (newChannelForm.type === 'company' && newChannelForm.adminPhone) {
          const adminAgent: ChannelAgent = {
              id: `CA-${Date.now()}`,
              channelId: newChannel.id,
              name: newChannelForm.adminName || '管理员',
              phone: newChannelForm.adminPhone,
              position: '渠道管理员',
              totalDeals: 0,
              status: 'active',
              wechatBound: false,
              autoPushVacancy: false,
              role: 'admin'
          };
          setChannelAgents([...channelAgents, adminAgent]);
      }

      setIsAddChannelOpen(false);
      setNewChannelForm({ name: '', type: 'company', phone: '', commissionRate: 50, bankName: '', accountName: '', accountNumber: '', settlementMode: 'company', adminName: '', adminPhone: '' });
  };

  const handleBatchUpdateCommission = () => {
      setChannels(channels.map(c => ({...c, commissionRate: batchCommissionRate})));
      setIsBatchCommissionOpen(false);
      alert(`已成功将所有渠道佣金比例设置为 ${batchCommissionRate}%`);
  };

  const handleAddAgent = () => {
    if(!selectedChannel) return;
    const agent: ChannelAgent = {
        id: `CA-${Date.now()}`,
        channelId: selectedChannel.id,
        name: newAgent.name,
        phone: newAgent.phone,
        position: newAgent.position,
        totalDeals: 0,
        status: 'active',
        wechatBound: false,
        autoPushVacancy: false,
        role: 'agent'
    };
    setChannelAgents([...channelAgents, agent]);
    setIsAddAgentOpen(false);
    setNewAgent({ name: '', phone: '', position: '经纪人' });
  };

  const handleBindWeChat = () => {
      if (bindingAgentId) {
          setChannelAgents(channelAgents.map(a => a.id === bindingAgentId ? { ...a, wechatBound: true } : a));
          setQrModalOpen(false);
          setBindingAgentId(null);
          alert('微信绑定成功！');
      }
  };

  const toggleAutoPush = (agentId: string) => {
      setChannelAgents(channelAgents.map(a => {
          if (a.id === agentId) {
              if (!a.wechatBound && !a.autoPushVacancy) {
                  alert("请先绑定微信公众号后再开启自动推送");
                  return a;
              }
              return { ...a, autoPushVacancy: !a.autoPushVacancy };
          }
          return a;
      }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">渠道分销管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理外部中介公司、经纪人及佣金结算</p>
        </div>
        {channelView === 'list' && (
           <div className="flex gap-2">
               <Button variant="outline" onClick={() => setIsBatchCommissionOpen(true)}>
                   <Settings2 size={18} className="mr-2" /> 批量佣金设置
               </Button>
               <Button onClick={() => setIsAddChannelOpen(true)}>
                   <UserPlus size={18} className="mr-2" /> 新增合作渠道
               </Button>
           </div>
        )}
      </div>

      {channelView === 'list' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
           {/* Channel Dashboard */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-20">
                        <Building2 size={80} />
                    </div>
                    <p className="text-purple-100 text-sm font-medium mb-1">合作渠道总数</p>
                    <h2 className="text-3xl font-bold">{channels.length} 家</h2>
                    <div className="mt-4 flex items-center gap-2 text-xs bg-white/20 w-fit px-2 py-1 rounded-lg backdrop-blur-sm">
                        含中介公司与个人经纪
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                     <div>
                        <p className="text-slate-500 text-sm font-medium mb-1">累计带客成交</p>
                        <h2 className="text-3xl font-bold text-slate-900">{totalReferrals} 单</h2>
                     </div>
                     <div className="flex items-center gap-2 text-green-600 text-xs mt-2">
                         <TrendingUp size={14} /> 本月新增 +5
                     </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                     <div>
                        <p className="text-slate-500 text-sm font-medium mb-1">累计支出佣金</p>
                        <h2 className="text-3xl font-bold text-slate-900">¥ {totalCommission.toLocaleString()}</h2>
                     </div>
                     <p className="text-xs text-slate-400 mt-2">平均佣金率 35%-50%</p>
                </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               {channels.map(channel => (
                   <Card 
                       key={channel.id} 
                       className="flex flex-col justify-between hover:shadow-lg transition-all cursor-pointer group border-l-4 border-l-transparent hover:border-l-blue-500"
                       onClick={() => { setSelectedChannel(channel); setChannelView('detail'); }}
                   >
                       <div className="p-6">
                           <div className="flex justify-between items-start mb-4">
                               <div className="flex items-center gap-3">
                                   <div className={`p-2 rounded-lg ${channel.type === 'company' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                                       {channel.type === 'company' ? <Building2 size={20} /> : <Users size={20} />}
                                   </div>
                                   <div>
                                       <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{channel.name}</h3>
                                       <p className="text-xs text-slate-500">{channel.phone}</p>
                                   </div>
                               </div>
                               <button className="text-slate-400 hover:text-slate-600">
                                   <MoreHorizontal size={20} />
                               </button>
                           </div>
                           
                           <div className="flex flex-wrap items-center gap-2 mb-4">
                               <Badge color="gray">佣金 {channel.commissionRate}%</Badge>
                               <Badge color={channel.settlementMode === 'company' ? 'purple' : 'blue'}>
                                   {channel.settlementMode === 'company' ? '公对公结算' : '经纪人提现'}
                               </Badge>
                           </div>

                           <div className="grid grid-cols-2 gap-4 py-4 border-t border-slate-100">
                               <div>
                                   <p className="text-xs text-slate-500 mb-1">累计推荐</p>
                                   <div className="flex items-center gap-1">
                                       <Users size={14} className="text-slate-400" />
                                       <span className="font-bold text-slate-900">{channel.totalReferrals} 人</span>
                                   </div>
                               </div>
                               <div>
                                   <p className="text-xs text-slate-500 mb-1">已付佣金</p>
                                   <div className="flex items-center gap-1">
                                       <DollarSign size={14} className="text-slate-400" />
                                       <span className="font-bold text-slate-900">¥{channel.totalCommissionPaid.toLocaleString()}</span>
                                   </div>
                               </div>
                           </div>
                       </div>
                       <div className="bg-slate-50 p-3 text-center text-xs text-blue-600 font-medium group-hover:bg-blue-50 transition-colors">
                           点击管理详情与人员 &rarr;
                       </div>
                   </Card>
               ))}
               
               <div 
                  onClick={() => setIsAddChannelOpen(true)}
                  className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 min-h-[200px] cursor-pointer hover:bg-slate-50 hover:border-blue-300 hover:text-blue-500 transition-all group"
               >
                   <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center mb-3 transition-colors">
                       <UserPlus size={24} />
                   </div>
                   <span className="font-medium">邀请新渠道</span>
                   <span className="text-xs mt-1">生成邀请海报/链接</span>
               </div>
           </div>
        </div>
      )}

      {/* Detail View */}
      {channelView === 'detail' && selectedChannel && (
          <div className="space-y-6 animate-in slide-in-from-right duration-300">
              <button 
                onClick={() => setChannelView('list')}
                className="flex items-center text-slate-500 hover:text-slate-900 transition-colors mb-2"
              >
                  <ArrowLeft size={16} className="mr-1" /> 返回列表
              </button>

              {/* Header Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex items-center gap-4">
                          <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-2xl ${selectedChannel.type === 'company' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                              {selectedChannel.type === 'company' ? <Building2 /> : <Users />}
                          </div>
                          <div>
                              <h1 className="text-2xl font-bold text-slate-900">{selectedChannel.name}</h1>
                              <div className="flex items-center gap-4 mt-1 text-slate-500 text-sm">
                                  <span className="flex items-center gap-1"><Phone size={14} /> {selectedChannel.phone}</span>
                                  <span className="flex items-center gap-1"><Briefcase size={14} /> 佣金: {selectedChannel.commissionRate}%</span>
                                  {selectedChannel.adminName && (
                                      <span className="flex items-center gap-1 text-blue-600"><ShieldCheck size={14} /> 管理员: {selectedChannel.adminName}</span>
                                  )}
                              </div>
                          </div>
                      </div>
                      <div className="flex gap-2">
                          <Button variant="outline">编辑资料</Button>
                          <Button variant="secondary">暂停合作</Button>
                      </div>
                  </div>

                  {/* Payment Info Card */}
                  <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl text-white shadow-lg flex flex-col justify-between relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-4 opacity-10">
                           <CreditCard size={100} />
                       </div>
                       <div className="flex justify-between items-start z-10">
                           <div>
                               <p className="text-slate-400 text-xs uppercase font-medium">结算账户 ({selectedChannel.settlementMode === 'company' ? '对公' : '个人'})</p>
                               <h3 className="text-lg font-bold mt-1">{selectedChannel.paymentInfo?.bankName || '未设置银行'}</h3>
                           </div>
                           <CreditCard size={24} className="text-slate-400" />
                       </div>
                       <div className="z-10 mt-6">
                           <p className="font-mono text-xl tracking-wider mb-2">{selectedChannel.paymentInfo?.accountNumber || '**** **** ****'}</p>
                           <p className="text-xs text-slate-400">户名: {selectedChannel.paymentInfo?.accountName || '-'}</p>
                       </div>
                  </div>
              </div>

              {/* Business Data Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-6">
                      <Card className="p-6">
                          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                              <BarChart3 size={20} className="text-blue-500" /> 业务概况
                          </h3>
                          <div className="grid grid-cols-3 gap-4 mb-6">
                              <div className="p-4 bg-slate-50 rounded-lg">
                                  <p className="text-xs text-slate-500">累计成交</p>
                                  <p className="text-xl font-bold text-slate-900">{selectedChannel.totalReferrals} 单</p>
                              </div>
                              <div className="p-4 bg-slate-50 rounded-lg">
                                  <p className="text-xs text-slate-500">成交总额 (估)</p>
                                  <p className="text-xl font-bold text-slate-900">¥ {(selectedChannel.totalReferrals * 4500).toLocaleString()}</p>
                              </div>
                              <div className="p-4 bg-slate-50 rounded-lg">
                                  <p className="text-xs text-slate-500">实付佣金</p>
                                  <p className="text-xl font-bold text-green-600">¥ {selectedChannel.totalCommissionPaid.toLocaleString()}</p>
                              </div>
                          </div>
                          
                          {/* Mock Chart Visualization */}
                          <div className="h-48 flex items-end justify-between gap-2 px-4 pb-2 border-b border-l border-slate-200">
                              {[3, 5, 2, 8, 4, 6].map((h, i) => (
                                  <div key={i} className="w-full bg-blue-100 rounded-t hover:bg-blue-200 transition-colors relative group" style={{height: `${h * 10}%`}}>
                                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-slate-500 opacity-0 group-hover:opacity-100">{h}单</div>
                                  </div>
                              ))}
                          </div>
                          <div className="flex justify-between text-xs text-slate-400 mt-2 px-4">
                              <span>1月</span><span>2月</span><span>3月</span><span>4月</span><span>5月</span><span>6月</span>
                          </div>
                      </Card>
                  </div>

                  {/* Personnel Management Section */}
                  <div className="md:col-span-1">
                      <Card className="h-full flex flex-col">
                          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                                  <Users size={20} className="text-orange-500" /> 人员管理
                              </h3>
                              <Button size="sm" variant="ghost" onClick={() => setIsAddAgentOpen(true)}>
                                  <UserPlus size={16} />
                              </Button>
                          </div>
                          <div className="flex-1 overflow-y-auto p-2">
                              {channelAgents.filter(a => a.channelId === selectedChannel.id).length > 0 ? (
                                  <div className="space-y-2">
                                      {channelAgents.filter(a => a.channelId === selectedChannel.id).map(agent => (
                                          <div key={agent.id} className="p-3 bg-white rounded-lg border border-slate-100 shadow-sm">
                                              <div className="flex justify-between items-start mb-2">
                                                  <div className="flex items-center gap-2">
                                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${agent.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'}`}>
                                                          {agent.name[0]}
                                                      </div>
                                                      <div>
                                                          <p className="text-sm font-medium text-slate-900 flex items-center gap-1">
                                                              {agent.name}
                                                              {agent.role === 'admin' && <ShieldCheck size={12} className="text-purple-500"/>}
                                                          </p>
                                                          <p className="text-xs text-slate-500">{agent.position} • {agent.totalDeals}单</p>
                                                      </div>
                                                  </div>
                                                  <div className="flex gap-1">
                                                      <button className="p-1.5 text-slate-400 hover:text-blue-600"><Edit3 size={14} /></button>
                                                      <button className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 size={14} /></button>
                                                  </div>
                                              </div>
                                              
                                              {/* Features Config */}
                                              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-50">
                                                  <div 
                                                    className={`flex items-center justify-between p-1.5 rounded text-xs cursor-pointer hover:bg-slate-50 ${agent.wechatBound ? 'text-green-600 bg-green-50/50' : 'text-slate-400'}`}
                                                    onClick={() => { setBindingAgentId(agent.id); setQrModalOpen(true); }}
                                                  >
                                                      <span className="flex items-center gap-1">
                                                          <Smartphone size={12} />
                                                          {agent.wechatBound ? '已绑定' : '未绑定'}
                                                      </span>
                                                      {!agent.wechatBound && <QrCode size={12} />}
                                                  </div>
                                                  
                                                  <div 
                                                    className="flex items-center justify-between p-1.5 rounded text-xs cursor-pointer hover:bg-slate-50 text-slate-600"
                                                    onClick={() => toggleAutoPush(agent.id)}
                                                  >
                                                      <span className="flex items-center gap-1">
                                                          <BellRing size={12} /> 自动推房
                                                      </span>
                                                      {agent.autoPushVacancy ? (
                                                          <ToggleRight size={16} className="text-green-600" />
                                                      ) : (
                                                          <ToggleLeft size={16} className="text-slate-300" />
                                                      )}
                                                  </div>
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              ) : (
                                  <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
                                      <Users size={32} className="mb-2 opacity-50" />
                                      <p className="text-sm">暂无下属人员</p>
                                      <Button size="sm" variant="outline" className="mt-4" onClick={() => setIsAddAgentOpen(true)}>添加经纪人</Button>
                                  </div>
                              )}
                          </div>
                      </Card>
                  </div>
              </div>
          </div>
      )}

      {/* Add Channel Modal */}
      <Modal
        isOpen={isAddChannelOpen}
        onClose={() => setIsAddChannelOpen(false)}
        title="新增合作渠道"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsAddChannelOpen(false)}>取消</Button>
                <Button onClick={handleAddChannel}>保存</Button>
            </div>
        }
      >
        <div className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                 <Select 
                     label="渠道类型"
                     required
                     value={newChannelForm.type}
                     onChange={e => setNewChannelForm({...newChannelForm, type: e.target.value})}
                     options={[
                         { label: '中介公司 (链家/我爱我家)', value: 'company' },
                         { label: '独立经纪人', value: 'individual' },
                         { label: '普通转介绍人', value: 'referral' }
                     ]}
                 />
                 <Input 
                    label="联系电话" 
                    required 
                    placeholder="负责人电话" 
                    value={newChannelForm.phone}
                    onChange={e => setNewChannelForm({...newChannelForm, phone: e.target.value})}
                 />
             </div>
             <Input 
                label="渠道名称/姓名" 
                required 
                placeholder="如：链家望京店" 
                value={newChannelForm.name}
                onChange={e => setNewChannelForm({...newChannelForm, name: e.target.value})}
             />
             
             <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                 <h3 className="font-bold text-sm text-slate-800 mb-2">佣金与结算</h3>
                 <div className="flex items-center gap-2 mb-3">
                     <span className="text-sm text-slate-600">首月租金的</span>
                     <input 
                        type="number" 
                        className="w-16 rounded border-slate-300 text-center px-1 py-1" 
                        value={newChannelForm.commissionRate}
                        onChange={e => setNewChannelForm({...newChannelForm, commissionRate: parseInt(e.target.value)})}
                     />
                     <span className="text-sm text-slate-600">%</span>
                 </div>
                 
                 <div className="flex items-center gap-4">
                     <span className="text-sm text-slate-600">结算模式:</span>
                     <label className="flex items-center gap-2 cursor-pointer">
                         <input 
                            type="radio" 
                            name="settlement" 
                            className="text-blue-600"
                            checked={newChannelForm.settlementMode === 'company'}
                            onChange={() => setNewChannelForm({...newChannelForm, settlementMode: 'company'})}
                         />
                         <span className="text-sm">公司统一结算 (对公)</span>
                     </label>
                     <label className="flex items-center gap-2 cursor-pointer">
                         <input 
                            type="radio" 
                            name="settlement" 
                            className="text-blue-600"
                            checked={newChannelForm.settlementMode === 'agent'}
                            onChange={() => setNewChannelForm({...newChannelForm, settlementMode: 'agent'})}
                         />
                         <span className="text-sm">经纪人个人结算</span>
                     </label>
                 </div>
             </div>

             {newChannelForm.type === 'company' && (
                 <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 space-y-3">
                     <div className="flex items-center gap-2 text-purple-800 font-bold text-sm">
                         <ShieldCheck size={14} /> 管理员账号设置
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                         <Input 
                            label="管理员姓名" 
                            placeholder="负责人姓名" 
                            className="bg-white"
                            value={newChannelForm.adminName}
                            onChange={e => setNewChannelForm({...newChannelForm, adminName: e.target.value})}
                         />
                         <Input 
                            label="登录手机号" 
                            placeholder="用于小程序管理" 
                            className="bg-white"
                            value={newChannelForm.adminPhone}
                            onChange={e => setNewChannelForm({...newChannelForm, adminPhone: e.target.value})}
                         />
                     </div>
                     <p className="text-[10px] text-purple-600">该账号将拥有查看旗下所有经纪人业绩的权限。</p>
                 </div>
             )}

             <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                 <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                     <CreditCard size={14} /> 收款账户信息 (选填)
                 </h3>
                 <Input 
                    label="开户银行" 
                    placeholder="如：招商银行北京分行" 
                    className="bg-white"
                    value={newChannelForm.bankName}
                    onChange={e => setNewChannelForm({...newChannelForm, bankName: e.target.value})}
                 />
                 <div className="grid grid-cols-2 gap-4">
                     <Input 
                        label="银行账号" 
                        placeholder="卡号/账号" 
                        className="bg-white"
                        value={newChannelForm.accountNumber}
                        onChange={e => setNewChannelForm({...newChannelForm, accountNumber: e.target.value})}
                     />
                     <Input 
                        label="账户名称" 
                        placeholder="与银行卡一致" 
                        className="bg-white"
                        value={newChannelForm.accountName}
                        onChange={e => setNewChannelForm({...newChannelForm, accountName: e.target.value})}
                     />
                 </div>
             </div>
        </div>
      </Modal>

      {/* Batch Commission Modal */}
      <Modal
        isOpen={isBatchCommissionOpen}
        onClose={() => setIsBatchCommissionOpen(false)}
        title="批量设置佣金比例"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsBatchCommissionOpen(false)}>取消</Button>
                <Button onClick={handleBatchUpdateCommission}>确认更新</Button>
            </div>
        }
      >
        <div className="space-y-4 py-4">
            <div className="bg-yellow-50 p-3 rounded-lg flex gap-2 items-start text-yellow-800 text-sm">
                <Settings2 size={18} className="shrink-0 mt-0.5" />
                <p>此操作将统一修改所有合作渠道（包括中介公司与个人）的佣金比例，请谨慎操作。</p>
            </div>
            <div className="flex items-center justify-center gap-3">
                 <span className="font-medium text-slate-700">统一设置为：首月租金的</span>
                 <input 
                    type="number" 
                    className="w-24 text-center text-lg font-bold border-b-2 border-blue-500 focus:outline-none py-1" 
                    value={batchCommissionRate}
                    onChange={(e) => setBatchCommissionRate(parseInt(e.target.value))}
                    autoFocus
                 />
                 <span className="font-medium text-slate-700">%</span>
            </div>
        </div>
      </Modal>

      {/* Add Agent Modal */}
      <Modal
        isOpen={isAddAgentOpen}
        onClose={() => setIsAddAgentOpen(false)}
        title={`新增人员 - ${selectedChannel?.name}`}
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsAddAgentOpen(false)}>取消</Button>
                <Button onClick={handleAddAgent}>保存</Button>
            </div>
        }
      >
        <div className="space-y-4">
             <Input 
                label="姓名" 
                required 
                placeholder="经纪人姓名" 
                value={newAgent.name}
                onChange={e => setNewAgent({...newAgent, name: e.target.value})}
             />
             <Input 
                label="手机号" 
                required 
                placeholder="联系方式" 
                value={newAgent.phone}
                onChange={e => setNewAgent({...newAgent, phone: e.target.value})}
             />
             <Input 
                label="职位/备注" 
                placeholder="例如：高级经理" 
                value={newAgent.position}
                onChange={e => setNewAgent({...newAgent, position: e.target.value})}
             />
        </div>
      </Modal>

      {/* WeChat Binding QR Modal */}
      <Modal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title="绑定微信公众号"
        footer={
            <div className="flex justify-center w-full">
                <Button onClick={handleBindWeChat} className="w-full">模拟扫码成功</Button>
            </div>
        }
      >
          <div className="flex flex-col items-center justify-center space-y-4 py-4">
              <div className="w-48 h-48 bg-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300">
                  <QrCode size={64} className="text-slate-400" />
              </div>
              <div className="text-center">
                  <p className="font-bold text-slate-900">请经纪人使用微信扫码</p>
                  <p className="text-xs text-slate-500 mt-1">关注公众号后将自动完成绑定</p>
              </div>
              <div className="bg-blue-50 text-blue-700 text-xs p-3 rounded-lg w-full">
                  💡 绑定后，系统将在房源空置或价格变动时，第一时间通过公众号推送给该经纪人。
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default ExternalChannels;
