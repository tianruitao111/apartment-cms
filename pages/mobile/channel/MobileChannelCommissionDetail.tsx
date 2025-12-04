import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, Calendar, Filter, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Card, Button, Badge, Select } from '../../../components/UI';
import { api } from '../../../services/api';

const MobileChannelCommissionDetail: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
  
  // Mock commission records
  const [commissionRecords, setCommissionRecords] = useState([
    {
      id: 1,
      propertyName: '阳光花园 3-2-101',
      tenantName: '王先生',
      amount: 2250,
      status: 'completed',
      date: '2023-11-05',
      paymentMethod: '微信',
      remark: '佣金已结算'
    },
    {
      id: 2,
      propertyName: '南湖东园 2-1-102',
      tenantName: '李女士',
      amount: 1800,
      status: 'completed',
      date: '2023-10-28',
      paymentMethod: '支付宝',
      remark: '佣金已结算'
    },
    {
      id: 3,
      propertyName: '望京SOHO 1-1-2001',
      tenantName: '张总',
      amount: 3000,
      status: 'pending',
      date: '2023-11-03',
      paymentMethod: '银行卡',
      remark: '佣金待结算'
    },
    {
      id: 4,
      propertyName: '酒仙桥 4-3-501',
      tenantName: '陈先生',
      amount: 1500,
      status: 'failed',
      date: '2023-10-20',
      paymentMethod: '微信',
      remark: '结算失败，银行卡信息错误'
    }
  ]);
  
  useEffect(() => {
    // Simulate API call
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);
  
  const filteredRecords = commissionRecords.filter(record => {
    if (activeFilter === 'all') return true;
    return record.status === activeFilter;
  });
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge color="green">已结算</Badge>;
      case 'pending':
        return <Badge color="blue">待结算</Badge>;
      case 'failed':
        return <Badge color="red">结算失败</Badge>;
      default:
        return <Badge color="gray">未知</Badge>;
    }
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'pending':
        return <Clock size={16} className="text-blue-600" />;
      case 'failed':
        return <XCircle size={16} className="text-red-600" />;
      default:
        return null;
    }
  };
  
  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"></div>
          <p className="text-sm text-slate-500">加载中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-10 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold text-slate-900">佣金明细</h1>
        </div>
      </div>
      
      {/* Filter Bar */}
      <div className="px-4 py-3 bg-white border-b border-slate-100">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'all', label: '全部' },
            { id: 'pending', label: '待结算' },
            { id: 'completed', label: '已结算' },
            { id: 'failed', label: '结算失败' }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id as any)}
              className={`px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap transition-all ${activeFilter === filter.id ? 'bg-orange-500 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Commission Summary */}
      <div className="p-4">
        <Card className="p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-4">佣金统计</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">累计佣金</p>
              <h4 className="text-xl font-bold text-orange-600">¥ 7,550.00</h4>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">已结算</p>
              <h4 className="text-xl font-bold text-green-600">¥ 4,050.00</h4>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">待结算</p>
              <h4 className="text-xl font-bold text-blue-600">¥ 3,000.00</h4>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Commission Records */}
      <div className="p-4">
        <div className="space-y-3">
          {filteredRecords.length === 0 ? (
            <div className="bg-white p-8 rounded-xl text-center">
              <DollarSign size={48} className="text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700 mb-2">暂无佣金记录</h3>
              <p className="text-sm text-slate-500">当前筛选条件下没有佣金记录</p>
            </div>
          ) : (
            filteredRecords.map(record => (
              <Card key={record.id} className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-slate-900">{record.propertyName}</h4>
                    <p className="text-sm text-slate-600 mt-1">租客：{record.tenantName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xl font-bold text-orange-600">¥{record.amount}</h4>
                    {getStatusBadge(record.status)}
                  </div>
                </div>
                
                <div className="flex items-center gap-3 text-sm text-slate-600 mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} className="text-slate-400" />
                    <span>{record.date}</span>
                  </div>
                  <span className="text-slate-400">·</span>
                  <span>{record.paymentMethod}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  {getStatusIcon(record.status)}
                  <span className={
                    record.status === 'completed' ? 'text-green-600' : 
                    record.status === 'pending' ? 'text-blue-600' : 'text-red-600'
                  }>
                    {record.remark}
                  </span>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileChannelCommissionDetail;