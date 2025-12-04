
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wrench, Brush, MessageCircle, Clock, ChevronRight, Plus, Camera, ArrowLeft, Loader2 } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select } from '../../../components/UI';
import { api } from '../../../services/api';

const MobileTenantServices: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestType, setRequestType] = useState<'repair' | 'clean'>('repair');
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({ desc: '', time: '', date: new Date().toISOString().split('T')[0], timeSlot: 'am' });

  useEffect(() => {
      // Fetch service tickets from API
      const fetchTickets = async () => {
          setIsLoading(true);
          try {
              const response = await api.maintenance.listTickets();
              if (response.success) {
                  setHistory(response.data);
              }
          } catch (error) {
              console.error('Failed to fetch service tickets:', error);
          } finally {
              setIsLoading(false);
          }
      };

      fetchTickets();
  }, []);

  const handleSubmit = async () => {
      setIsSubmitting(true);
      try {
          // Create ticket through API
          const response = await api.maintenance.createTicket({
              type: requestType,
              issue: formData.desc || (requestType === 'repair' ? '日常维修' : '日常保洁'),
              priority: 'normal',
              status: 'pending',
              propertyUnit: '阳光花园 3-2-101' // This would come from tenant's property in a real app
          });
          
          if (response.success) {
              // Add new ticket to history
              const newTicket = {
                  ...response.data,
                  date: new Date().toISOString().split('T')[0]
              };
              setHistory([newTicket, ...history]);
              setIsRequestModalOpen(false);
              setActiveTab('history');
              setFormData({ desc: '', time: '', date: new Date().toISOString().split('T')[0], timeSlot: 'am' });
              alert('服务申请已提交，管家将尽快联系您！');
          }
      } catch (error) {
          console.error('Failed to create service ticket:', error);
          alert('服务申请提交失败，请重试');
      } finally {
          setIsSubmitting(false);
      }
  };

  if (isLoading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="animate-spin" size={32} />
              <span className="text-xs">加载服务记录中...</span>
          </div>
      );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-lg font-bold text-slate-900">生活服务</h1>
      </div>

      <div className="p-4">
          {/* Service Grid */}
          <h2 className="text-sm font-bold text-slate-900 mb-3">选择服务</h2>
          <div className="grid grid-cols-3 gap-3 mb-6">
              <button 
                onClick={() => { setRequestType('repair'); setIsRequestModalOpen(true); }}
                className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                      <Wrench size={24} />
                  </div>
                  <span className="text-xs font-medium text-slate-700">设施维修</span>
              </button>
              <button 
                onClick={() => { setRequestType('clean'); setIsRequestModalOpen(true); }}
                className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                  <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
                      <Brush size={24} />
                  </div>
                  <span className="text-xs font-medium text-slate-700">保洁服务</span>
              </button>
              <button className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform">
                  <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center">
                      <MessageCircle size={24} />
                  </div>
                  <span className="text-xs font-medium text-slate-700">投诉建议</span>
              </button>
          </div>

          {/* History Section */}
          <h2 className="text-sm font-bold text-slate-900 mb-3 flex justify-between items-center">
              服务记录
              <span className="text-xs font-normal text-slate-400">最近半年</span>
          </h2>
          
          <div className="space-y-3">
              {history.map(item => (
                  <Card key={item.id} className="p-4">
                      <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                              <Badge color={item.type === 'repair' ? 'blue' : 'green'}>
                                  {item.type === 'repair' ? '维修' : '保洁'}
                              </Badge>
                              <h3 className="font-bold text-slate-800">{item.title}</h3>
                          </div>
                          <span className={`text-xs font-bold ${item.status === 'completed' ? 'text-slate-400' : 'text-orange-500'}`}>
                              {item.status === 'completed' ? '已完成' : '处理中'}
                          </span>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mb-3">
                          <Clock size={12} /> 提交时间: {item.date}
                      </p>
                      
                      {item.status === 'completed' ? (
                          <div className="bg-slate-50 p-2 rounded text-xs text-slate-600">
                              评价: {item.comment}
                          </div>
                      ) : (
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-orange-500 h-full w-1/2 animate-pulse"></div>
                          </div>
                      )}
                  </Card>
              ))}
          </div>
      </div>

      {/* Request Modal */}
      <Modal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        title={requestType === 'repair' ? "申请维修" : "预约保洁"}
        footer={
            <Button className="w-full" onClick={handleSubmit}>提交申请</Button>
        }
      >
          <div className="space-y-4">
              <div className="bg-yellow-50 p-3 rounded-lg text-xs text-yellow-700">
                  {requestType === 'repair' 
                    ? '温馨提示：非人为损坏通常由房东承担费用，人为损坏需租客自费。'
                    : '保洁服务为收费项目，日常保洁 ¥40/小时，深度保洁 ¥60/小时。'
                  }
              </div>
              
              <Input 
                label="需求描述" 
                placeholder={requestType === 'repair' ? "如：马桶堵塞、灯泡不亮" : "如：擦玻璃、厨房油污清理"}
                value={formData.desc}
                onChange={e => setFormData({...formData, desc: e.target.value})}
              />
              
              <div className="grid grid-cols-2 gap-4">
                  <Input 
                    type="date" 
                    label="期望上门日期" 
                    defaultValue={new Date().toISOString().split('T')[0]}
                  />
                  <Select 
                    label="时间段"
                    options={[
                        { label: '上午 09:00-12:00', value: 'am' },
                        { label: '下午 14:00-18:00', value: 'pm' },
                    ]}
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">上传照片 (选填)</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-xl h-24 flex flex-col items-center justify-center text-slate-400 bg-slate-50">
                      <Camera size={24} className="mb-1" />
                      <span className="text-xs">点击上传现场照片</span>
                  </div>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default MobileTenantServices;
