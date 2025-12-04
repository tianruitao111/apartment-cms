
import React, { useState, useEffect } from 'react';
import { DollarSign, Wallet, Building2, ChevronRight, Share2, Copy, ShieldCheck, Users, AlertCircle, PenTool, UserPlus, BellRing, CheckCircle2, Clock } from 'lucide-react';
import { Card, Button, Badge, Select, Modal, Input } from '../../../components/UI';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { PushMessage } from '../../../types';

const MobileChannelHome: React.FC = () => {
  const navigate = useNavigate();
  
  // Simulation State
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'agent'>('agent');
  const [settlementMode, setSettlementMode] = useState<'company' | 'agent'>('agent');
  const [messages, setMessages] = useState<PushMessage[]>([]);
  
  // Withdrawal Modal State
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Fetch Messages
  useEffect(() => {
      const loadMessages = async () => {
          try {
              const res = await api.marketing.getMessages('external');
              if (res.success) {
                  setMessages(res.data);
              }
          } catch (e) {
              console.error("Failed to load messages");
          }
      };
      loadMessages();
      // Poll for new messages
      const interval = setInterval(loadMessages, 5000);
      return () => clearInterval(interval);
  }, []);

  const handleWithdraw = () => {
      if (!withdrawAmount) return alert("请输入提现金额");
      setIsWithdrawing(true);
      setTimeout(() => {
          setIsWithdrawing(false);
          setIsWithdrawModalOpen(false);
          setWithdrawAmount('');
          alert("提现申请已提交，预计 24 小时内到账！");
      }, 1500);
  };

  return (
    <div className="space-y-6 p-4 pb-20">
       {/* Simulation Controls (For Demo) */}
       <div className="bg-slate-100 p-2 rounded-lg text-xs flex gap-2 items-center mb-4">
           <span className="font-bold text-slate-500">演示控制:</span>
           <select 
             className="bg-white border border-slate-300 rounded px-1 py-0.5"
             value={currentUserRole}
             onChange={(e) => setCurrentUserRole(e.target.value as any)}
           >
               <option value="agent">普通经纪人视角</option>
               <option value="admin">渠道管理员视角</option>
           </select>
           <select 
             className="bg-white border border-slate-300 rounded px-1 py-0.5"
             value={settlementMode}
             onChange={(e) => setSettlementMode(e.target.value as any)}
           >
               <option value="agent">个人结算模式</option>
               <option value="company">公司统一结算</option>
           </select>
       </div>

       {/* Role Header */}
       <div className="flex items-center gap-3 mb-2">
           <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${currentUserRole === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
               {currentUserRole === 'admin' ? '管' : '经'}
           </div>
           <div>
               <h1 className="text-lg font-bold text-slate-900">
                   {currentUserRole === 'admin' ? '链家地产(望京店)' : '王经纪'}
               </h1>
               <p className="text-xs text-slate-500 flex items-center gap-1">
                   {currentUserRole === 'admin' ? <><ShieldCheck size={12}/> 渠道管理员</> : '高级经纪人'}
               </p>
           </div>
       </div>

       {/* Notifications Section (New) */}
       {messages.length > 0 && (
           <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
               <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold text-sm">
                   <BellRing size={14} className="animate-pulse" /> 最新房源动态
               </div>
               <div className="space-y-2">
                   {messages.slice(0, 3).map(msg => (
                       <div key={msg.id} className="bg-white p-3 rounded-lg shadow-sm border border-blue-50 text-sm">
                           <div className="flex justify-between items-start mb-1">
                               <span className="font-bold text-slate-800">{msg.title}</span>
                               <span className="text-[10px] text-slate-400">{msg.createdAt}</span>
                           </div>
                           <p className="text-xs text-slate-600 line-clamp-2">{msg.body}</p>
                           {msg.type === 'vacancy' && (
                               <div className="mt-2 pt-2 border-t border-slate-50 flex justify-end">
                                   <button 
                                     onClick={() => navigate('/mobile/channel/market')}
                                     className="text-xs text-blue-600 font-medium flex items-center gap-1"
                                   >
                                       去推广 <ChevronRight size={10} />
                                   </button>
                               </div>
                           )}
                       </div>
                   ))}
               </div>
           </div>
       )}

       {/* Commission Wallet Card */}
       <div className={`rounded-2xl p-6 text-white shadow-xl relative overflow-hidden ${currentUserRole === 'admin' ? 'bg-gradient-to-br from-purple-900 to-indigo-900' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
           <div className="flex justify-between items-start mb-6">
               <div>
                   <p className="text-white/70 text-xs font-medium mb-1 flex items-center gap-1">
                       <Wallet size={12} /> {currentUserRole === 'admin' ? '公司总佣金账户' : '我的可提现佣金'}
                   </p>
                   <h1 className="text-3xl font-bold">
                       {currentUserRole === 'admin' ? '¥ 128,400.00' : '¥ 8,250.00'}
                   </h1>
               </div>
               
               {/* Withdrawal Logic */}
               {currentUserRole === 'admin' ? (
                   <button 
                        onClick={() => setIsWithdrawModalOpen(true)}
                        className="bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg shadow-purple-500/30 hover:bg-purple-400 transition-colors"
                   >
                       申请结算
                   </button>
               ) : (
                   settlementMode === 'company' ? (
                       <button disabled className="bg-white/10 text-white/50 px-3 py-1.5 rounded-lg text-xs font-bold cursor-not-allowed border border-white/10">
                           公司统一结算
                       </button>
                   ) : (
                       <button 
                            onClick={() => setIsWithdrawModalOpen(true)}
                            className="bg-orange-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg shadow-orange-500/30 hover:bg-orange-400 transition-colors"
                        >
                           去提现
                       </button>
                   )
               )}
           </div>
           
           {/* Info Message for Agent in Company Mode */}
           {currentUserRole === 'agent' && settlementMode === 'company' && (
               <div className="bg-white/10 rounded px-2 py-1 text-[10px] text-white/80 mb-4 flex items-center gap-1">
                   <AlertCircle size={10} /> 本渠道佣金由公司账户统一接收，个人无法提现。
               </div>
           )}
           
           <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
               <div>
                   <p className="text-white/50 text-xs">累计收益</p>
                   <p className="text-lg font-bold">{currentUserRole === 'admin' ? '¥ 450,800' : '¥ 42,800'}</p>
               </div>
               <div>
                   <p className="text-white/50 text-xs">本月成交</p>
                   <p className="text-lg font-bold">{currentUserRole === 'admin' ? '24 单' : '3 单'}</p>
               </div>
           </div>
       </div>

       {/* Quick Actions */}
       <div className="grid grid-cols-2 gap-3">
           <button 
             onClick={() => navigate('/mobile/contract/new')}
             className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center gap-2 active:bg-slate-50"
           >
               <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                   <PenTool size={20} />
               </div>
               <span className="font-bold text-slate-700 text-sm">发起签约</span>
           </button>
           <button 
             onClick={() => alert('报备功能开发中...')}
             className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center gap-2 active:bg-slate-50"
           >
               <div className="bg-green-50 text-green-600 p-2 rounded-lg">
                   <UserPlus size={20} />
               </div>
               <span className="font-bold text-slate-700 text-sm">报备客户</span>
           </button>
       </div>

       {/* Admin Specific: Team Performance */}
       {currentUserRole === 'admin' && (
           <div>
               <div className="flex justify-between items-center mb-3">
                   <h3 className="font-bold text-slate-900">团队业绩排行</h3>
                   <span className="text-xs text-slate-500">本月</span>
               </div>
               <Card className="divide-y divide-slate-50">
                   {[
                       { name: '王经纪', deal: 8, comm: 18000, rank: 1 },
                       { name: '李小明', deal: 6, comm: 12500, rank: 2 },
                       { name: '张三', deal: 4, comm: 9200, rank: 3 },
                   ].map((agent) => (
                       <div key={agent.name} className="p-3 flex items-center justify-between">
                           <div className="flex items-center gap-3">
                               <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${agent.rank === 1 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-500'}`}>
                                   {agent.rank}
                               </div>
                               <div>
                                   <p className="text-sm font-bold text-slate-800">{agent.name}</p>
                                   <p className="text-xs text-slate-400">{agent.deal} 单成交</p>
                               </div>
                           </div>
                           <p className="text-sm font-bold text-slate-900">¥ {agent.comm.toLocaleString()}</p>
                       </div>
                   ))}
                   <div className="p-3 text-center text-xs text-blue-600 cursor-pointer">
                       查看全部成员 &rarr;
                   </div>
               </Card>
           </div>
       )}

       {/* Property Market Teaser */}
       <div>
           <div className="flex justify-between items-center mb-3">
               <h3 className="font-bold text-slate-900">高佣房源市集</h3>
               <button onClick={() => navigate('/mobile/channel/market')} className="text-xs text-slate-500 flex items-center">
                   查看全部 <ChevronRight size={12} />
               </button>
           </div>
           
           <div className="space-y-4">
               {[1, 2].map(i => (
                   <Card key={i} className="flex gap-4 p-3 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/mobile/channel/market')}>
                       <div className="w-24 h-24 bg-slate-200 rounded-lg flex-shrink-0 overflow-hidden relative">
                           <img src={`https://picsum.photos/200?random=${i+10}`} className="w-full h-full object-cover" />
                           <div className="absolute top-0 left-0 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-br-lg font-bold">
                               佣 ¥2250
                           </div>
                       </div>
                       <div className="flex-1 flex flex-col justify-between">
                           <div>
                               <h4 className="font-bold text-slate-900 text-sm line-clamp-1">阳光花园 3-2-101 精装两居</h4>
                               <div className="flex gap-1 mt-1">
                                   <Badge color="gray" className="text-[10px] px-1 py-0">朝阳区</Badge>
                                   <Badge color="gray" className="text-[10px] px-1 py-0">近地铁</Badge>
                               </div>
                           </div>
                           <div className="flex justify-between items-end">
                               <p className="text-blue-600 font-bold text-sm">¥ 4500/月</p>
                               <button className="p-2 bg-slate-50 rounded-full text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                                   <Share2 size={16} />
                               </button>
                           </div>
                       </div>
                   </Card>
               ))}
           </div>
       </div>

       {/* Withdrawal Modal */}
       <Modal
         isOpen={isWithdrawModalOpen}
         onClose={() => setIsWithdrawModalOpen(false)}
         title="申请佣金提现"
         footer={<Button className="w-full bg-slate-900" onClick={handleWithdraw} isLoading={isWithdrawing}>确认提现</Button>}
       >
           <div className="space-y-4">
               <div className="bg-slate-50 p-4 rounded-xl text-center">
                   <p className="text-xs text-slate-500 mb-1">可提现余额</p>
                   <p className="text-2xl font-bold text-slate-900">
                        {currentUserRole === 'admin' ? '¥ 128,400.00' : '¥ 8,250.00'}
                   </p>
               </div>
               
               <Input 
                 label="提现金额" 
                 type="number"
                 placeholder="请输入金额" 
                 value={withdrawAmount}
                 onChange={e => setWithdrawAmount(e.target.value)}
               />
               
               <Select 
                 label="到账银行卡"
                 options={[
                     { label: '招商银行 (尾号8899)', value: 'cmb' },
                     { label: '工商银行 (尾号1234)', value: 'icbc' },
                 ]}
               />
               
               <div className="text-xs text-slate-400">
                   • 单笔提现最低 ¥100<br/>
                   • 预计 T+1 工作日到账
               </div>
           </div>
       </Modal>
    </div>
  );
};

export default MobileChannelHome;
