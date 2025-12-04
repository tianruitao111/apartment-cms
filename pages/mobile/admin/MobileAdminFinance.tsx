
import React, { useState } from 'react';
import { TrendingUp, AlertCircle, CheckCircle2, Send, Phone, MessageSquare, Filter, Calendar } from 'lucide-react';
import { Card, Button, Badge } from '../../../components/UI';

const MobileAdminFinance: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'unpaid' | 'paid'>('unpaid');

  // Mock Data specific to Admin View
  const summary = {
    total: 158000,
    received: 124500,
    pending: 33500,
    progress: 78 // %
  };

  const bills = [
    { id: 'B-001', room: '阳光花园 3-2-101', tenant: '张三', amount: 4500, date: '2023-11-01', status: 'overdue', days: 4 },
    { id: 'B-002', room: '书香公寓 1-1-502', tenant: '李四', amount: 3200, date: '2023-11-05', status: 'unpaid', days: 0 },
    { id: 'B-003', room: 'CBD公寓 B-1204', tenant: '王五', amount: 6000, date: '2023-11-01', status: 'paid', paidAt: '2023-11-01 10:00' },
    { id: 'B-004', room: '阳光花园 2-1-301', tenant: '赵六', amount: 4200, date: '2023-11-01', status: 'paid', paidAt: '2023-10-31 18:30' },
  ];

  const filteredBills = bills.filter(b => 
    activeTab === 'unpaid' ? (b.status === 'unpaid' || b.status === 'overdue') : b.status === 'paid'
  );

  const handleRemind = (tenant: string) => {
      alert(`已向租客 [${tenant}] 发送催缴短信提醒！`);
  };

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-slate-900">财务收租</h1>
        <button className="text-slate-500"><Filter size={20} /></button>
      </div>

      {/* Dashboard Card */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
              <div>
                  <p className="text-slate-400 text-xs mb-1">本月应收总额</p>
                  <h2 className="text-3xl font-bold">¥ {summary.total.toLocaleString()}</h2>
              </div>
              <div className="bg-white/10 p-2 rounded-lg">
                  <TrendingUp size={20} className="text-green-400" />
              </div>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
              <div className="flex justify-between text-xs">
                  <span className="text-green-400">已收 ¥{summary.received.toLocaleString()}</span>
                  <span className="text-orange-400">待收 ¥{summary.pending.toLocaleString()}</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: `${summary.progress}%` }}></div>
              </div>
              <p className="text-xs text-slate-500 text-right">收租率 {summary.progress}%</p>
          </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100">
        <button
          onClick={() => setActiveTab('unpaid')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'unpaid' ? 'bg-slate-800 text-white shadow' : 'text-slate-500'}`}
        >
          <AlertCircle size={14} /> 催缴 / 待收
        </button>
        <button
          onClick={() => setActiveTab('paid')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'paid' ? 'bg-slate-800 text-white shadow' : 'text-slate-500'}`}
        >
          <CheckCircle2 size={14} /> 已收款
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
          {filteredBills.map(bill => (
              <Card key={bill.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                      <div>
                          <h3 className="font-bold text-slate-900">{bill.room}</h3>
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                              <span className="bg-slate-100 px-1 rounded text-slate-600">{bill.tenant}</span>
                              {bill.status === 'overdue' && <span className="text-red-500 font-medium">已逾期 {bill.days} 天</span>}
                          </p>
                      </div>
                      <div className="text-right">
                          <p className="text-lg font-bold text-slate-900">¥{bill.amount}</p>
                          <p className="text-[10px] text-slate-400">应收: {bill.date}</p>
                      </div>
                  </div>

                  {activeTab === 'unpaid' ? (
                      <div className="pt-3 border-t border-slate-50 flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="flex-1 text-xs h-8"
                            onClick={() => alert('拨打电话...')}
                          >
                              <Phone size={14} className="mr-1" /> 电话
                          </Button>
                          <Button 
                            size="sm" 
                            className="flex-1 text-xs h-8 bg-slate-900 hover:bg-slate-800"
                            onClick={() => handleRemind(bill.tenant)}
                          >
                              <MessageSquare size={14} className="mr-1" /> 一键催租
                          </Button>
                      </div>
                  ) : (
                      <div className="pt-3 border-t border-slate-50 flex justify-between items-center">
                          <span className="text-xs text-green-600 flex items-center gap-1">
                              <CheckCircle2 size={12} /> 支付成功
                          </span>
                          <span className="text-[10px] text-slate-400">实收时间: {bill.paidAt}</span>
                      </div>
                  )}
              </Card>
          ))}
          
          {filteredBills.length === 0 && (
              <div className="text-center py-10 text-slate-400 flex flex-col items-center">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                      <CheckCircle2 size={24} className="text-slate-300" />
                  </div>
                  <p className="text-sm">暂无相关账单</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default MobileAdminFinance;
