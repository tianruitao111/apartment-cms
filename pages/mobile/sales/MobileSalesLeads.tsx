
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Phone, MessageSquare, Calendar, ChevronRight, User, Filter, Hand, Download, Users, Briefcase } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select } from '../../../components/UI';

const MobileSalesLeads: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'my' | 'public'>('my');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Mock My Leads Data
  const [leads, setLeads] = useState([
    { id: 1, name: '王先生', phone: '138****1234', source: '安居客', status: 'new', intent: '高', budget: '5000-6000', area: '望京', lastContact: '10分钟前' },
    { id: 2, name: '李女士', phone: '139****5678', source: '上门', status: 'follow', intent: '中', budget: '3500-4000', area: '酒仙桥', lastContact: '2天前' },
    { id: 3, name: '张总', phone: '186****9999', source: '老客推荐', status: 'visit', intent: '高', budget: '8000+', area: 'CBD', lastContact: '昨天' },
  ]);

  // Mock Public Pool Data
  const [publicLeads, setPublicLeads] = useState([
      { id: 101, name: '陈先生', source: '系统分配', budget: '4000-5000', area: '亚运村', daysInPool: 2 },
      { id: 102, name: '赵女士', source: '过期释放', budget: '6000+', area: '三元桥', daysInPool: 1 },
  ]);

  const handleGrab = (lead: any) => {
      // Move from public to private
      setPublicLeads(prev => prev.filter(l => l.id !== lead.id));
      setLeads(prev => [{
          id: lead.id,
          name: lead.name,
          phone: '13*********', // Hidden until grabbed
          source: '公海捞取',
          status: 'new',
          intent: '未知',
          budget: lead.budget,
          area: lead.area,
          lastContact: '刚刚'
      }, ...prev]);
      alert('捞取成功！已转入私客列表');
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center justify-between sticky top-0 z-10 border-b border-slate-100">
        <h1 className="text-xl font-bold text-slate-900">客源管理</h1>
        <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus size={18} className="mr-1" /> 录入
        </Button>
      </div>

      {/* Tabs */}
      <div className="p-4">
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button
              onClick={() => setActiveTab('my')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'my' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500'}`}
            >
              <User size={16} /> 我的私客
            </button>
            <button
              onClick={() => setActiveTab('public')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'public' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500'}`}
            >
              <Users size={16} /> 公海池
            </button>
          </div>
      </div>

      {/* Search */}
      <div className="px-4 mb-4">
          <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="搜索姓名/手机号" 
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
          </div>
      </div>

      {/* List */}
      <div className="px-4 space-y-3">
          {activeTab === 'my' ? (
              leads.map(lead => (
                  <Card key={lead.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/mobile/sales/lead/${lead.id}`)}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900">{lead.name}</h3>
                            <Badge color={lead.status === 'new' ? 'red' : lead.status === 'visit' ? 'green' : 'blue'}>
                                {lead.status === 'new' ? '新客' : lead.status === 'visit' ? '已带看' : '跟进中'}
                            </Badge>
                        </div>
                        <span className="text-xs text-slate-400">{lead.lastContact}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 text-xs text-slate-600 mb-3">
                          <span className="bg-slate-100 px-2 py-1 rounded">{lead.area}</span>
                          <span className="bg-slate-100 px-2 py-1 rounded">{lead.budget}</span>
                          <span className="bg-slate-100 px-2 py-1 rounded">意向{lead.intent}</span>
                      </div>

                      <div className="flex gap-2 border-t border-slate-50 pt-3">
                          <Button size="sm" variant="outline" className="flex-1 h-8 text-xs">
                              <Phone size={14} className="mr-1" /> 电话
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 h-8 text-xs">
                              <MessageSquare size={14} className="mr-1" /> 微信
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1 h-8 text-xs">
                              <Calendar size={14} className="mr-1" /> 约看
                          </Button>
                      </div>
                  </Card>
              ))
          ) : (
              publicLeads.map(lead => (
                  <Card key={lead.id} className="p-4 border-l-4 border-l-slate-300">
                      <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900">{lead.name} <span className="text-xs font-normal text-slate-400">(未分配)</span></h3>
                          <span className="text-xs text-orange-500">滞留 {lead.daysInPool} 天</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-600 mb-3">
                          <span className="bg-slate-100 px-2 py-1 rounded">{lead.area}</span>
                          <span className="bg-slate-100 px-2 py-1 rounded">{lead.budget}</span>
                          <span className="bg-slate-100 px-2 py-1 rounded">{lead.source}</span>
                      </div>
                      <Button onClick={() => handleGrab(lead)} className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 text-white">
                          <Hand size={16} className="mr-2" /> 立即捞取
                      </Button>
                  </Card>
              ))
          )}
          
          {((activeTab === 'my' && leads.length === 0) || (activeTab === 'public' && publicLeads.length === 0)) && (
              <div className="text-center py-12 text-slate-400">暂无数据</div>
          )}
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="录入线索"
        footer={<Button onClick={() => setIsAddModalOpen(false)} className="w-full">保存</Button>}
      >
          <div className="space-y-4">
              <Input label="客户姓名" placeholder="请输入" />
              <Input label="联系电话" placeholder="请输入" />
              <div className="grid grid-cols-2 gap-4">
                  <Select label="意向区域" options={[{label:'望京', value:'wj'}]} />
                  <Select label="预算范围" options={[{label:'5k-8k', value:'5-8'}]} />
              </div>
              <Input label="备注" placeholder="需求描述..." />
          </div>
      </Modal>
    </div>
  );
};

export default MobileSalesLeads;
