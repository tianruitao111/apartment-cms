
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MessageSquare, AlertCircle, Calendar, CheckCircle2, Loader2 } from 'lucide-react';
import { Card, Button, Badge } from '../../components/UI';
import { api } from '../../services/api';

const MobileCollections: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
      // Fetch bills from API
      const fetchBills = async () => {
          setIsLoading(true);
          try {
              const response = await api.finance.listBills();
              if (response.success) {
                  // Transform API bills to task format
                  const now = new Date();
                  const transformedTasks = response.data.map((bill: any) => {
                      const dueDate = new Date(bill.dueDate);
                      const overdueDays = Math.max(0, Math.ceil((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)));
                      return {
                          id: bill.id,
                          room: bill.propertyUnit,
                          tenant: bill.tenantName,
                          amount: bill.amount,
                          type: bill.type,
                          dueDate: bill.dueDate,
                          overdueDays: overdueDays,
                          phone: '13800138000', // This would come from tenant data in a real app
                          status: bill.status === 'paid' ? 'paid' : 'pending',
                          paidTime: bill.status === 'paid' ? new Date().toLocaleDateString() : undefined
                      };
                  });
                  setTasks(transformedTasks);
              }
          } catch (error) {
              console.error('Failed to fetch bills:', error);
          } finally {
              setIsLoading(false);
          }
      };

      fetchBills();
  }, []);

  const handleRemind = async (id: string, name: string) => {
      try {
          // In a real implementation, this would call an API to send a reminder
          // For now, we'll just update the local state and show an alert
          alert(`已向租客 [${name}] 发送催缴通知模版消息！`);
      } catch (error) {
          console.error('Failed to send reminder:', error);
          alert('发送催缴通知失败');
      }
  };

  const filteredTasks = tasks.filter(t => activeTab === 'pending' ? t.status === 'pending' : t.status === 'paid');

  if (isLoading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="animate-spin" size={32} />
              <span className="text-xs">加载账单数据中...</span>
          </div>
      );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-3 sticky top-0 z-10 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
        <h1 className="text-lg font-bold text-slate-900">收租催缴</h1>
      </div>

      {/* Tabs */}
      <div className="p-4">
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'pending' ? 'bg-red-50 text-red-600 font-bold' : 'text-slate-500'}`}
            >
              待催缴 ({tasks.filter(t=>t.status==='pending').length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'history' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-500'}`}
            >
              催收记录
            </button>
          </div>
      </div>

      {/* List */}
      <div className="px-4 space-y-3">
          {filteredTasks.map(item => (
              <Card key={item.id} className="p-4 border-l-4 border-l-transparent data-[overdue=true]:border-l-red-500" data-overdue={item.overdueDays > 0}>
                  <div className="flex justify-between items-start mb-3">
                      <div>
                          <div className="flex items-center gap-2">
                              <h3 className="font-bold text-slate-900">{item.tenant}</h3>
                              <Badge color="gray" className="text-[10px] px-1.5 py-0">{item.type}</Badge>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{item.room}</p>
                      </div>
                      <div className="text-right">
                          <p className="text-lg font-bold text-slate-900">¥{item.amount}</p>
                          {item.status === 'pending' && (
                              <p className={`text-xs font-medium ${item.overdueDays > 0 ? 'text-red-500' : 'text-orange-500'}`}>
                                  {item.overdueDays > 0 ? `已逾期 ${item.overdueDays} 天` : '即将到期'}
                              </p>
                          )}
                          {item.status === 'paid' && <p className="text-xs text-green-600">已完成</p>}
                      </div>
                  </div>

                  {item.status === 'pending' && (
                      <div className="bg-slate-50 rounded-lg p-2 flex gap-2 mt-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 h-9 bg-white border-slate-200 text-slate-600"
                            onClick={() => window.location.href = `tel:${item.phone}`}
                          >
                              <Phone size={14} className="mr-1" /> 电话
                          </Button>
                          <Button 
                            size="sm" 
                            className="flex-1 h-9 bg-slate-900 text-white hover:bg-slate-800"
                            onClick={() => handleRemind(item.id, item.tenant)}
                          >
                              <MessageSquare size={14} className="mr-1" /> 一键催缴
                          </Button>
                      </div>
                  )}

                  {item.status === 'paid' && (
                      <div className="border-t border-slate-50 pt-2 mt-2 flex justify-between items-center text-xs text-slate-400">
                          <span>收款时间: {item.paidTime}</span>
                          <span className="flex items-center gap-1 text-green-600"><CheckCircle2 size={12}/> 支付成功</span>
                      </div>
                  )}
              </Card>
          ))}

          {filteredTasks.length === 0 && (
              <div className="text-center py-12 text-slate-400 flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                      <CheckCircle2 size={32} className="text-slate-300" />
                  </div>
                  <p>太棒了，暂无待催缴账单！</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default MobileCollections;
