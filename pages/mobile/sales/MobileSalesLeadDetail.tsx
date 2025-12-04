import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MessageSquare, Calendar, Edit, Save, User, Briefcase, MapPin, DollarSign, Clock, CheckCircle, XCircle, Tag, Filter, Plus } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select } from '../../../components/UI';
import { api } from '../../../services/api';

// 临时 Textarea 组件
const Textarea: React.FC<any> = ({ label, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>}
    <textarea className={`w-full rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-blue-200 shadow-sm px-3 py-2 text-sm focus:ring-4 focus:ring-opacity-20 transition-all ${className}`} {...props} />
  </div>
);

const MobileSalesLeadDetail: React.FC = () => {
  const navigate = useNavigate();
  const { leadId } = useParams<{ leadId: string }>();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [error, setError] = useState('');
  
  // Mock lead data
  const [lead, setLead] = useState({
    id: parseInt(leadId || '1'),
    name: '王先生',
    phone: '138****1234',
    source: '安居客',
    status: 'new',
    intent: '高',
    budget: '5000-6000',
    area: '望京',
    lastContact: '10分钟前',
    nextFollowUp: '今天 14:00',
    description: '客户需要望京区域的两居室，预算5000-6000元，希望近期能看房。',
    createdAt: '2023-11-05 10:00',
    updatedAt: '2023-11-05 10:00'
  });
  
  // Mock follow-up records
  const [followUpRecords, setFollowUpRecords] = useState([
    {
      id: 1,
      date: '2023-11-05 10:00',
      type: '电话',
      content: '初次联系，客户表示需要望京区域的两居室，预算5000-6000元，希望近期能看房。',
      nextAction: '约定今天14:00看房',
      createdBy: '销售A'
    },
    {
      id: 2,
      date: '2023-11-04 16:30',
      type: '微信',
      content: '发送了几套望京区域的房源信息，客户表示需要进一步了解。',
      nextAction: '第二天电话跟进',
      createdBy: '销售A'
    }
  ]);
  
  // Follow-up form data
  const [followUpForm, setFollowUpForm] = useState({
    type: '电话',
    content: '',
    nextAction: '',
    nextDate: new Date().toISOString().split('T')[0],
    nextTime: '14:00'
  });
  
  const handleEdit = () => {
    setIsEditing(true);
  };
  
  const handleSave = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsEditing(false);
      setIsLoading(false);
      alert('保存成功！');
    }, 1000);
  };
  
  const handleFollowUpSubmit = () => {
    if (!followUpForm.content) {
      setError('请填写跟进内容');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      const newRecord = {
        id: followUpRecords.length + 1,
        date: new Date().toISOString(),
        type: followUpForm.type,
        content: followUpForm.content,
        nextAction: followUpForm.nextAction,
        createdBy: '当前用户'
      };
      
      setFollowUpRecords([newRecord, ...followUpRecords]);
      setFollowUpModalOpen(false);
      setFollowUpForm({
        type: '电话',
        content: '',
        nextAction: '',
        nextDate: new Date().toISOString().split('T')[0],
        nextTime: '14:00'
      });
      setIsLoading(false);
      alert('跟进记录添加成功！');
    }, 1000);
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge color="red">新客</Badge>;
      case 'follow':
        return <Badge color="blue">跟进中</Badge>;
      case 'visit':
        return <Badge color="green">已带看</Badge>;
      case 'deal':
        return <Badge color="purple">已成交</Badge>;
      case 'lost':
        return <Badge color="gray">已流失</Badge>;
      default:
        return <Badge color="gray">未知</Badge>;
    }
  };
  
  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center justify-between sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-xl font-bold text-slate-900">线索详情</h1>
        <div className="flex gap-2">
          {isEditing ? (
            <Button size="sm" onClick={handleSave} isLoading={isLoading}>
              <Save size={18} className="mr-1" /> 保存
            </Button>
          ) : (
            <Button size="sm" onClick={handleEdit}>
              <Edit size={18} className="mr-1" /> 编辑
            </Button>
          )}
          <Button size="sm" onClick={() => setIsFollowUpModalOpen(true)}>
            <Plus size={18} className="mr-1" /> 跟进
          </Button>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 mx-4 rounded-lg flex items-center gap-2">
          <XCircle size={14} />
          {error}
          <button onClick={() => setError('')} className="ml-auto"><XCircle size={14} /></button>
        </div>
      )}
      
      <div className="p-4 space-y-4">
        {/* Lead Basic Info */}
        <Card className="p-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{lead.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                {getStatusBadge(lead.status)}
                <Badge color="indigo">意向{lead.intent}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-9">
                <Phone size={16} className="mr-1" /> 电话
              </Button>
              <Button size="sm" variant="outline" className="h-9">
                <MessageSquare size={16} className="mr-1" /> 微信
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-500">联系电话</p>
              <p className="font-medium">{lead.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-500">来源渠道</p>
              <p className="font-medium">{lead.source}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-500">预算范围</p>
              <p className="font-medium">{lead.budget} 元/月</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-500">意向区域</p>
              <p className="font-medium">{lead.area}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-500">上次联系</p>
              <p className="font-medium">{lead.lastContact}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-500">下次跟进</p>
              <p className="font-medium">{lead.nextFollowUp}</p>
            </div>
          </div>
          
          <div className="mt-4 space-y-1">
            <p className="text-xs text-slate-500">客户需求</p>
            <p className="font-medium">{lead.description}</p>
          </div>
        </Card>
        
        {/* Follow-up Timeline */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-bold text-slate-900">跟进记录</h3>
            <Button size="sm" variant="outline" onClick={() => setIsFollowUpModalOpen(true)}>
              <Plus size={16} className="mr-1" /> 添加记录
            </Button>
          </div>
          
          <div className="space-y-4">
            {followUpRecords.map((record, index) => (
              <div key={record.id} className="flex gap-3">
                <div className="relative">
                  <div className={`w-3 h-3 rounded-full bg-indigo-600 border-2 border-white shadow ${index === 0 ? '' : 'mt-6'}`}></div>
                  {index !== followUpRecords.length - 1 && (
                    <div className="absolute left-1.5 top-3 bottom-0 w-0.5 bg-slate-200"></div>
                  )}
                </div>
                <div className="flex-1 bg-white p-4 rounded-xl shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <Badge color="blue">{record.type}</Badge>
                      <span className="text-xs text-slate-500">{record.date}</span>
                    </div>
                    <span className="text-xs text-slate-400">{record.createdBy}</span>
                  </div>
                  <p className="text-sm mb-3">{record.content}</p>
                  {record.nextAction && (
                    <div className="bg-indigo-50 p-2 rounded-lg">
                      <p className="text-xs text-indigo-800 flex items-center gap-1">
                        <Calendar size={12} className="text-indigo-600" />
                        <span className="font-medium">下一步：</span>
                        {record.nextAction}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Related Properties */}
        <div>
          <h3 className="text-lg font-bold text-slate-900 mb-3">推荐房源</h3>
          <div className="space-y-3">
            {/* Mock property card */}
            <Card className="p-4 flex gap-3">
              <div className="w-20 h-20 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                <img src="https://picsum.photos/200" alt="房源图片" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-slate-800">望京SOHO 2室1厅</h4>
                  <span className="font-bold text-indigo-600">¥5,800/月</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  <Badge color="gray" className="text-[10px]">2室1厅</Badge>
                  <Badge color="gray" className="text-[10px]">85㎡</Badge>
                  <Badge color="gray" className="text-[10px]">南北通透</Badge>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <MapPin size={14} className="text-slate-400" />
                  <span className="text-xs text-slate-500">望京</span>
                  <span className="text-xs text-slate-500">·</span>
                  <span className="text-xs text-slate-500">距离地铁13号线望京站500米</span>
                </div>
              </div>
            </Card>
            
            {/* Mock property card */}
            <Card className="p-4 flex gap-3">
              <div className="w-20 h-20 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                <img src="https://picsum.photos/201" alt="房源图片" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-slate-800">南湖东园 2室1厅</h4>
                  <span className="font-bold text-indigo-600">¥5,200/月</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  <Badge color="gray" className="text-[10px]">2室1厅</Badge>
                  <Badge color="gray" className="text-[10px]">78㎡</Badge>
                  <Badge color="gray" className="text-[10px]">东西朝向</Badge>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <MapPin size={14} className="text-slate-400" />
                  <span className="text-xs text-slate-500">望京</span>
                  <span className="text-xs text-slate-500">·</span>
                  <span className="text-xs text-slate-500">距离地铁14号线阜通站800米</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Follow-up Modal */}
      <Modal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        title="添加跟进记录"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsFollowUpModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleFollowUpSubmit} isLoading={isLoading}>
              保存记录
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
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
          
          <Textarea 
            label="跟进内容"
            placeholder="请描述本次跟进的情况..."
            value={followUpForm.content}
            onChange={(e) => setFollowUpForm({...followUpForm, content: e.target.value})}
            rows={4}
          />
          
          <Textarea 
            label="下一步计划"
            placeholder="请描述下一步的跟进计划..."
            value={followUpForm.nextAction}
            onChange={(e) => setFollowUpForm({...followUpForm, nextAction: e.target.value})}
            rows={2}
          />
        </div>
      </Modal>
    </div>
  );
};

export default MobileSalesLeadDetail;