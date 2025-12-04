
import React from 'react';
import { Users, Phone, CalendarCheck, TrendingUp, ChevronRight, UserPlus, PenTool } from 'lucide-react';
import { Card, Badge, Button } from '../../../components/UI';
import { useNavigate } from 'react-router-dom';

export const MobileSalesHome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 p-4">
       {/* Sales Header */}
       <div className="flex justify-between items-center text-white bg-indigo-600 -mx-4 -mt-4 p-6 pb-12 rounded-b-[2rem] shadow-lg mb-6">
           <div>
               <p className="text-indigo-100 text-xs">本月业绩目标 (元)</p>
               <h1 className="text-3xl font-bold mt-1">¥ 58,000</h1>
               <div className="mt-2 flex items-center gap-2 text-xs bg-indigo-500/50 w-fit px-2 py-1 rounded-lg">
                   <TrendingUp size={12} /> 目标达成率 72%
               </div>
           </div>
           <div className="text-right">
               <p className="text-indigo-100 text-xs">本月签单</p>
               <p className="text-2xl font-bold">12 单</p>
           </div>
       </div>

       {/* Funnel Stats */}
       <div className="grid grid-cols-3 gap-3 -mt-16 relative z-10 px-2">
           <Card className="p-3 text-center shadow-md">
               <p className="text-xs text-slate-400">新增线索</p>
               <p className="text-xl font-bold text-slate-800 mt-1">45</p>
               <p className="text-[10px] text-green-500">↑ 12%</p>
           </Card>
           <Card className="p-3 text-center shadow-md">
               <p className="text-xs text-slate-400">带看量</p>
               <p className="text-xl font-bold text-slate-800 mt-1">28</p>
               <p className="text-[10px] text-slate-400">-</p>
           </Card>
           <Card className="p-3 text-center shadow-md">
               <p className="text-xs text-slate-400">签约量</p>
               <p className="text-xl font-bold text-indigo-600 mt-1">12</p>
               <p className="text-[10px] text-green-500">↑ 5%</p>
           </Card>
       </div>

       {/* Leads List */}
       <div className="flex justify-between items-center mt-6">
           <h3 className="font-bold text-slate-900">待跟进线索</h3>
           <button onClick={() => navigate('/mobile/sales/leads')} className="text-xs text-indigo-600 flex items-center">
               全部线索 <ChevronRight size={12} />
           </button>
       </div>

       <div className="space-y-3">
           {[
               { name: '王先生', area: '望京', budget: '5k-6k', status: 'new', time: '10分钟前' },
               { name: '李女士', area: '海淀', budget: '3k-4k', status: 'follow', time: '2小时前' },
               { name: '陈总', area: 'CBD', budget: '8k+', status: 'visit', time: '昨天' },
           ].map((lead, i) => (
               <Card key={i} className="p-4 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                           {lead.name[0]}
                       </div>
                       <div>
                           <div className="flex items-center gap-2">
                               <h4 className="font-bold text-slate-900">{lead.name}</h4>
                               {lead.status === 'new' && <Badge color="red" className="text-[10px] px-1 py-0">新客</Badge>}
                           </div>
                           <p className="text-xs text-slate-500 mt-0.5">意向: {lead.area} · {lead.budget}</p>
                       </div>
                   </div>
                   <div className="flex items-center gap-3">
                       <div className="text-right">
                           <p className="text-xs text-slate-400">{lead.time}</p>
                           <p className="text-xs font-medium text-indigo-600 mt-1">
                               {lead.status === 'visit' ? '已约看' : lead.status === 'follow' ? '跟进中' : '待回访'}
                           </p>
                       </div>
                       <a href="#" className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                           <Phone size={16} />
                       </a>
                   </div>
               </Card>
           ))}
       </div>

       <div className="grid grid-cols-2 gap-3 pt-4">
           <Button className="w-full bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50" onClick={() => navigate('/mobile/sales/leads')}>
               <UserPlus size={18} className="mr-2" /> 录入线索
           </Button>
           <Button className="w-full bg-indigo-600 shadow-lg shadow-indigo-200" onClick={() => navigate('/mobile/contract/new')}>
               <PenTool size={18} className="mr-2" /> 快速签约
           </Button>
       </div>
    </div>
  );
};
