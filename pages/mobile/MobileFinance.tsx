
import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, Clock, ChevronRight, Receipt, Loader2, ShieldCheck } from 'lucide-react';
import { Card, Button, Badge, Modal } from '../../components/UI';
import { api } from '../../services/api';

const MobileFinance: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'unpaid' | 'history'>('unpaid');
  const [bills, setBills] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Payment State
  const [payingBill, setPayingBill] = useState<string | null>(null); // Bill ID being paid
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');

  useEffect(() => {
      // Fetch bills from API
      const fetchBills = async () => {
          setIsLoading(true);
          try {
              const response = await api.finance.listBills();
              if (response.success) {
                  setBills(response.data);
              }
          } catch (error) {
              console.error('Failed to fetch bills:', error);
          } finally {
              setIsLoading(false);
          }
      };

      fetchBills();
  }, []);

  const filteredBills = bills.filter(b => b.status === (activeTab === 'unpaid' ? 'unpaid' : 'paid'));

  const handlePay = async (bill: any) => {
      setPayingBill(bill.id);
      setPaymentStatus('processing');
      
      try {
          // Initiate payment through API
          const res = await api.finance.initiatePayment(bill.id, 'wechat');
          if (res.success) {
              // Simulate User completing payment in WeChat
              setTimeout(async () => {
                  const checkRes = await api.finance.checkPaymentStatus(res.data.transactionId);
                  if (checkRes.success) {
                      setPaymentStatus('success');
                      // Update local state to reflect paid status
                      setBills(prev => prev.map(b => b.id === bill.id ? { ...b, status: 'paid' } : b));
                      
                      // Auto close modal after delay
                      setTimeout(() => {
                          setPayingBill(null);
                          setPaymentStatus('idle');
                      }, 2000);
                  }
              }, 2000);
          }
      } catch (e) {
          alert("支付失败，请重试");
          setPayingBill(null);
          setPaymentStatus('idle');
      }
  };

  if (isLoading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="animate-spin" size={32} />
              <span className="text-xs">加载账单数据中...</span>
          </div>
      );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">我的钱包</h1>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
              <p className="text-blue-100 text-xs mb-1">待缴费总额 (元)</p>
              <h2 className="text-3xl font-bold mb-4">
                  {bills.filter(b => b.status === 'unpaid').reduce((acc, cur) => acc + cur.amount, 0).toLocaleString()}
              </h2>
              <div className="flex gap-3">
                  <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm backdrop-blur-sm flex items-center gap-2 transition-colors">
                      <Receipt size={16} /> 账单明细
                  </button>
                  <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-bold shadow-sm active:bg-blue-50 transition-colors">
                      一键缴费
                  </button>
              </div>
          </div>
          {/* Decor */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100">
        <button
          onClick={() => setActiveTab('unpaid')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'unpaid' ? 'bg-blue-600 text-white shadow' : 'text-slate-500'}`}
        >
          待支付 ({bills.filter(b=>b.status==='unpaid').length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'history' ? 'bg-blue-600 text-white shadow' : 'text-slate-500'}`}
        >
          缴费记录
        </button>
      </div>

      {/* Bill List */}
      <div className="space-y-3 pb-20">
          {filteredBills.map(bill => (
              <Card key={bill.id} className="p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                          <div className={`p-2.5 rounded-full ${bill.type === 'rent' ? 'bg-indigo-100 text-indigo-600' : 'bg-cyan-100 text-cyan-600'}`}>
                              {bill.type === 'rent' ? <CreditCard size={18} /> : <Receipt size={18} />}
                          </div>
                          <div>
                              <h3 className="font-bold text-slate-800">{bill.title}</h3>
                              <p className="text-xs text-slate-400">应缴日期: {bill.date}</p>
                          </div>
                      </div>
                      <span className="font-bold text-lg text-slate-900">¥ {bill.amount}</span>
                  </div>

                  {bill.status === 'unpaid' ? (
                      <div className="pt-3 border-t border-slate-50 flex justify-end">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 w-full" onClick={() => handlePay(bill)}>
                              微信支付
                          </Button>
                      </div>
                  ) : (
                      <div className="pt-3 border-t border-slate-50 flex justify-between items-center text-xs text-slate-400">
                          <span className="flex items-center gap-1 text-green-600"><CheckCircle size={12}/> 已完成支付</span>
                          <span>支付方式: 微信</span>
                      </div>
                  )}
              </Card>
          ))}
          {filteredBills.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-sm">
                  没有{activeTab === 'unpaid' ? '待支付' : '历史'}账单
              </div>
          )}
      </div>

      {/* Mock Payment Processing Modal */}
      {payingBill && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-200">
                  {paymentStatus === 'processing' && (
                      <div className="space-y-4">
                          <Loader2 className="animate-spin mx-auto text-blue-600" size={48} />
                          <h3 className="text-lg font-bold text-slate-900">正在支付...</h3>
                          <p className="text-sm text-slate-500">请在微信中完成付款</p>
                      </div>
                  )}
                  {paymentStatus === 'success' && (
                      <div className="space-y-4">
                          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2 animate-bounce">
                              <ShieldCheck size={32} />
                          </div>
                          <h3 className="text-xl font-bold text-slate-900">支付成功</h3>
                          <p className="text-sm text-slate-500">账单状态已更新</p>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default MobileFinance;
