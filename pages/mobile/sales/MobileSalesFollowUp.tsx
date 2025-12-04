import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Filter, Search, Plus, Clock, CheckCircle, Tag, Phone, MessageSquare, MapPin } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select } from '../../../components/UI';
import { api } from '../../../services/api';

// 临时 Textarea 组件
const Textarea: React.FC<any> = ({ label, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>}
    <textarea className={`w-full rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-blue-200 shadow-sm px-3 py-2 text-sm focus:ring-4 focus:ring-opacity-20 transition-all ${className}`} {...props} />
  </div>
);

const MobileSalesFollowUp: React.FC = () => {
  const navigate = useNavigate();
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'today' | 'upcoming' | 'overdue'>('all');
  
  // Mock follow-up records
  const [followUpRecords, setFollowUpRecords] = useState([
    {
      id: 1,
      leadId: 1,
      leadName: '王先生',
      date: '2023-11-05 14:00',
      type: '看房',
      status: 'pending',
      content: '约定今天14:00带客户看望京SOHO的房源',
      createdBy: '销售A'
    },
    {
      id: 2,
      leadId: 2,
      leadName: '李女士',
      date: '2023-11-06 10:00',
      type: '电话',
      status: 'pending',
      content: '跟进客户对酒仙桥房源的反馈',
      createdBy: '销售A'
    },
    {
      id: 3,
      leadId: 3,
      leadName: '张总',
      date: '2023-11-04 16:00',
      type: '微信',
      status: 'completed',
      content: '发送了CBD区域的高端房源信息',
      createdBy: '销售A'
    },
    {
      id: 4,
      leadId: 4,
      leadName: '陈先生',
      date: '2023-11-03 14:00',
      type: '看房',
      status: 'completed',
      content: '带客户看了亚运村的两居室',
      createdBy: '销售A'
    }
  ]);
  
  // Follow-up form data
  const [followUpForm, setFollowUpForm] = useState({
    leadId: '',
    type: '电话',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    content: ''
  });
  
  const handleFollowUpSubmit = () => {
    if (!followUpForm.leadId || !followUpForm.content) {
      setError('请填写完整信息');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      const newRecord = {
        id: followUpRecords.length + 1,
        leadId: parseInt(followUpForm.leadId),
        leadName: `客户${followUpForm.leadId}`,
        date: `${followUpForm.date} ${followUpForm.time}`,
        type: followUpForm.type,
        status: 'pending',
        content: followUpForm.content,
        createdBy: '当前用户'
      };
      
      setFollowUpRecords([newRecord, ...followUpRecords]);
      setFollowUpModalOpen(false);
      setFollowUpForm({
        leadId: '',
        type: '电话',
        date: new Date().toISOString().split('T')[0],
        time: '14:00',
        content: ''
      });
      setIsLoading(false);
      alert('跟进计划添加成功！');
    }, 1000);
  };
  
  const handleMarkCompleted = (recordId: number) => {
    setFollowUpRecords(prev => prev.map(record => 
      record.id === recordId ? { ...record, status: 'completed' } : record
    ));
    alert('已标记为完成！');
  };
  
  const filteredRecords = followUpRecords.filter(record => {
    const recordDate = new Date(record.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (activeFilter) {
      case 'today':
        const recordDay = new Date(record.date);
        recordDay.setHours(0, 0, 0, 0);
        return record.status === 'pending' && recordDay.getTime() === today.getTime();
      case 'upcoming':
        return record.status === 'pending' && recordDate > today;
      case 'overdue':
        return record.status === 'pending' && recordDate < today;
      default:
        return true;
    }
  });
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge color="blue">待跟进</Badge>;
      case 'completed':
        return <Badge color="green">已完成</Badge>;
      default:
        return <Badge color="gray">未知</Badge>;
    }
  };
  
  const getTypeIcon = (type: string) => {
    switch (type) {
      case '电话':
        return <Phone size={16} className="text-blue-600" />;
      case '微信':
        return <MessageSquare size={16} className="text-green-600" />;
      case '看房':
        return <MapPin size={16} className="text-purple-600" />;
      default:
        return <Tag size={16} className="text-gray-600" />;
    }
  };
  
  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center justify-between sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-xl font-bold text-slate-900">跟进管理</h1>
        <Button size="sm" onClick={() => setIsFollowUpModalOpen(true)}>
          <Plus size={18} className="mr-1" /> 新增
        </Button>
      </div>
      
      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 mx-4 rounded-lg flex items-center gap-2">
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto">×</button>
        </div>
      )}
      
      {/* Filter Bar */}
      <div className="px-4 py-3 bg-white border-b border-slate-100">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'all', label: '全部' },
            { id: 'today', label: '今天' },
            { id: 'upcoming', label: '即将到期' },
            { id: 'overdue', label: '已逾期' }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id as any)}
              className={`px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap transition-all ${activeFilter === filter.id ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="搜索客户姓名或跟进内容" 
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>
      
      {/* Follow-up List */}
      <div className="px-4 space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center">
            <Calendar size={48} className="text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700 mb-2">暂无跟进计划</h3>
            <p className="text-sm text-slate-500 mb-4">当前筛选条件下没有跟进计划</p>
            <Button variant="outline" onClick={() => setActiveFilter('all')}>
              查看全部
            </Button>
          </div>
        ) : (
          filteredRecords.map(record => (
            <Card key={record.id} className={`p-4 ${record.status === 'overdue' ? 'border-l-4 border-red-500' : ''}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-800">{record.leadName}</h3>
                  {getStatusBadge(record.status)}
                </div>
                {record.status === 'pending' && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-8 text-xs" 
                    onClick={() => handleMarkCompleted(record.id)}
                  >
                    <CheckCircle size={14} className="mr-1" /> 完成
                  </Button>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                <div className="flex items-center gap-1">
                  {getTypeIcon(record.type)}
                  <span>{record.type}</span>
                </div>
                <span className="text-slate-400">·</span>
                <div className="flex items-center gap-1">
                  <Clock size={14} className="text-slate-400" />
                  <span>{record.date}</span>
                </div>
              </div>
              
              <p className="text-sm mb-3">{record.content}</p>
              
              <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-500">{record.createdBy} 创建</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => navigate(`/mobile/sales/lead/${record.leadId}`)}>
                    查看详情
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 text-xs">
                    编辑
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
      
      {/* Add Follow-up Modal */}
      <Modal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        title="新增跟进计划"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsFollowUpModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleFollowUpSubmit} isLoading={isLoading}>
              保存
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Select 
            label="客户"
            value={followUpForm.leadId}
            onChange={(e) => setFollowUpForm({...followUpForm, leadId: e.target.value})}
            options={[
              { label: '请选择客户', value: '' },
              { label: '王先生 (1)', value: '1' },
              { label: '李女士 (2)', value: '2' },
              { label: '张总 (3)', value: '3' }
            ]}
          />
          
          <Select 
            label="跟进方式"
            value={followUpForm.type}
            onChange={(e) => setFollowUpForm({...followUpForm, type: e.target.value})}
            options={[
              { label: '电话', value: '电话' },
              { label: '微信', value: '微信' },
              { label: '看房', value: '看房' },
              { label: '其他', value: '其他' }
            ]}
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input 
              type="date" 
              label="日期"
              value={followUpForm.date}
              onChange={(e) => setFollowUpForm({...followUpForm, date: e.target.value})}
            />
            <Input 
              type="time" 
              label="时间"
              value={followUpForm.time}
              onChange={(e) => setFollowUpForm({...followUpForm, time: e.target.value})}
            />
          </div>
          
          <Textarea 
            label="跟进内容"
            placeholder="请描述跟进计划..."
            value={followUpForm.content}
            onChange={(e) => setFollowUpForm({...followUpForm, content: e.target.value})}
            rows={4}
          />
        </div>
      </Modal>
    </div>
  );
};

export default MobileSalesFollowUp;