

import React, { useState, useMemo, useEffect } from 'react';
import { Send, Download, AlertTriangle, CheckCircle2, TrendingUp, TrendingDown, Wallet, Plus, Trash2, Zap, Droplets, Calculator, Loader2, CalendarClock, PlayCircle, Receipt, FileText, Mail, Printer, Copy } from 'lucide-react';
import { Card, Button, Badge, Modal, Input, Select, Drawer } from '../components/UI';
import { Bill, Tenant, Property, Transaction } from '../types';
import { api } from '../services/api';

const Finance: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'income' | 'expense' | 'transactions' | 'invoices'>('income');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isMeterModalOpen, setIsMeterModalOpen] = useState(false);
  
  // Phase 2: Batch Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Async State
  const [isLoading, setIsLoading] = useState(true);
  const [bills, setBills] = useState<Bill[]>([]);
  const [summary, setSummary] = useState({ income: 0, expense: 0, pending: 0 });
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Invoices Mock Data & State
  const [invoices, setInvoices] = useState([
      { id: 'INV-001', tenant: '张三', amount: 4500, type: '普通发票', title: '个人', taxId: '', status: 'pending', date: '2023-11-02', email: 'zhangsan@example.com' },
      { id: 'INV-002', tenant: '李四', amount: 3200, type: '专用发票', title: '北京科技公司', taxId: '91110105...', status: 'issued', date: '2023-10-28', email: 'finance@company.com' },
  ]);
  const [viewInvoice, setViewInvoice] = useState<any>(null);

  // New Bill Form State
  const [newBill, setNewBill] = useState({
    amount: '',
    type: 'Rent',
    dueDate: new Date().toISOString().split('T')[0],
    tenantId: '',
    note: ''
  });

  // Meter Reading State
  const [meterReading, setMeterReading] = useState({
      propertyId: '',
      lastWater: 120, // Mock last reading
      currWater: '',
      waterPrice: 5,
      lastElec: 2450, // Mock last reading
      currElec: '',
      elecPrice: 1.2
  });

  const fetchData = async () => {
      setIsLoading(true);
      try {
          const [bRes, sRes, tRes, pRes, trRes] = await Promise.all([
              api.finance.listBills(),
              api.finance.getSummary(),
              api.tenants.list(),
              api.properties.list(),
              api.finance.listTransactions()
          ]);
          
          if (bRes.success) setBills(bRes.data);
          if (sRes.success) setSummary(sRes.data);
          if (tRes.success) setTenants(tRes.data);
          if (pRes.success) setProperties(pRes.data);
          if (trRes.success) setTransactions(trRes.data);
          
      } catch (e) {
          console.error("Failed to load finance data");
      } finally {
          setIsLoading(false);
      }
  };

  useEffect(() => {
      fetchData();
  }, []);

  const getBillType = (type: string) => {
    const types: Record<string, string> = { 'Rent': '租金', 'Utility': '水电费', 'Repair': '维修费', 'Deposit': '押金', 'Commission': '佣金', 'LateFee': '滞纳金', 'other': '其他' };
    return types[type] || type;
  };

  const getBillStatus = (status: string) => {
    switch(status) {
      case 'paid': return { label: '已支付', color: 'green' };
      case 'overdue': return { label: '已逾期', color: 'red' };
      default: return { label: '未支付', color: 'yellow' };
    }
  };

  const handleCreateBill = async () => {
    if (!newBill.amount || !newBill.tenantId) {
      alert("请完善账单信息");
      return;
    }

    const tenant = tenants.find(t => t.id === newBill.tenantId);
    const property = properties.find(p => p.id === tenant?.propertyId);

    const billData: Partial<Bill> = {
      tenantName: tenant?.name || '未知租客',
      propertyUnit: property ? `${property.community} ${property.unitNumber}` : '未关联',
      amount: Number(newBill.amount),
      type: newBill.type as any,
      dueDate: newBill.dueDate,
      status: 'unpaid'
    };

    try {
        const res = await api.finance.createBill(billData);
        if (res.success) {
            setBills([res.data, ...bills]);
            setIsCreateModalOpen(false);
            setNewBill({ amount: '', type: 'Rent', dueDate: new Date().toISOString().split('T')[0], tenantId: '', note: '' });
            alert("记账成功");
        }
    } catch(e) {
        alert("创建失败");
    }
  };

  const handleCreateMeterBill = async () => {
      if (!meterReading.propertyId || !meterReading.currWater || !meterReading.currElec) {
          alert("请完善抄表信息");
          return;
      }

      const waterUsage = Math.max(0, Number(meterReading.currWater) - meterReading.lastWater);
      const elecUsage = Math.max(0, Number(meterReading.currElec) - meterReading.lastElec);
      const totalAmount = (waterUsage * meterReading.waterPrice) + (elecUsage * meterReading.elecPrice);

      const property = properties.find(p => p.id === meterReading.propertyId);
      const tenant = tenants.find(t => t.propertyId === meterReading.propertyId);

      if (!tenant) {
          alert("该房源暂无关联租客，无法生成账单");
          return;
      }

      const billData: Partial<Bill> = {
          tenantName: tenant.name,
          propertyUnit: property ? `${property.community} ${property.unitNumber}` : '未知房源',
          amount: Math.round(totalAmount),
          type: 'Utility',
          dueDate: new Date().toISOString().split('T')[0],
          status: 'unpaid'
      };

      try {
          const res = await api.finance.createBill(billData);
          if (res.success) {
              setBills([res.data, ...bills]);
              setIsMeterModalOpen(false);
              setMeterReading({ propertyId: '', lastWater: 120, currWater: '', waterPrice: 5, lastElec: 2450, currElec: '', elecPrice: 1.2 });
              alert(`账单生成成功！总金额 ¥${Math.round(totalAmount)}`);
          }
      } catch (e) {
          alert("生成失败");
      }
  };

  // Phase 2: Batch Generation Logic
  const handleBatchGenerate = async () => {
      if (!confirm("确定要生成本月所有租客的账单吗？")) return;
      setIsGenerating(true);
      try {
          const res = await api.finance.autoGenerateMonthlyBills();
          if (res.success) {
              alert(`成功生成 ${res.data.generated} 笔本月租金账单！`);
              fetchData(); // Reload bills
          }
      } catch (e) {
          alert("生成失败");
      } finally {
          setIsGenerating(false);
      }
  };

  const handleMarkPaid = async (id: string) => {
      try {
          const res = await api.finance.markPaid(id);
          if (res.success) {
              setBills(bills.map(b => b.id === id ? { ...b, status: 'paid' } : b));
          }
      } catch (e) {
          alert("操作失败");
      }
  };

  const handleIssueInvoice = (id: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (confirm("确认开具电子发票并推送到租客邮箱？")) {
          setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'issued' } : inv));
          if (viewInvoice?.id === id) setViewInvoice({...viewInvoice, status: 'issued'});
          alert("开票成功！");
      }
  };

  const handleExport = () => {
      // Simple CSV Export
      const headers = ['账单ID', '租客', '房源', '类型', '金额', '到期日', '状态'];
      const rows = bills.map(b => [b.id, b.tenantName, b.propertyUnit, b.type, b.amount, b.dueDate, b.status]);
      const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `财务报表_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  if (isLoading) {
      return (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p>正在计算财务数据...</p>
          </div>
      );
  }

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">财务中心</h1>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
          <Button variant="secondary" onClick={handleBatchGenerate} isLoading={isGenerating} className="w-full sm:w-auto">
            <PlayCircle size={16} className="mr-1 sm:mr-2" /> 批量生成本月账单
          </Button>
          <Button variant="outline" onClick={() => setIsMeterModalOpen(true)} className="w-full sm:w-auto">
            <Zap size={16} className="mr-1 sm:mr-2" /> 水电抄表
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)} className="w-full sm:w-auto">
            <Plus size={16} className="mr-1 sm:mr-2" /> 记一笔
          </Button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 animate-in fade-in slide-in-from-top-4">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 sm:p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-10">
                  <Wallet size={80} />
              </div>
              <p className="text-emerald-100 text-xs sm:text-sm font-medium mb-1">本月实收 (元)</p>
              <h2 className="text-xl sm:text-3xl font-bold">¥ {summary.income.toLocaleString()}</h2>
              <div className="mt-3 sm:mt-4 flex items-center gap-2 text-xs bg-white/20 w-fit px-2 py-1 rounded-lg backdrop-blur-sm">
                  <TrendingUp size={12} /> 数据已同步
              </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm relative">
              <div className="flex justify-between items-start mb-2">
                  <div>
                      <p className="text-slate-500 text-xs sm:text-sm font-medium">待收账款 (元)</p>
                      <h2 className="text-xl sm:text-3xl font-bold text-slate-900 mt-1">¥ {summary.pending.toLocaleString()}</h2>
                  </div>
                  <div className="p-2 sm:p-3 bg-orange-50 text-orange-600 rounded-lg">
                      <AlertTriangle size={20} />
                  </div>
              </div>
              <p className="text-xs text-orange-600 mt-2 font-medium flex items-center gap-1">
                {bills.filter(b => b.status === 'overdue').length} 笔账单已逾期
                {bills.filter(b => b.status === 'overdue').length > 0 && (
                    <span className="text-xs bg-red-100 text-red-600 px-1 rounded ml-1">含滞纳金</span>
                )}
              </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm relative">
              <div className="flex justify-between items-start mb-2">
                  <div>
                      <p className="text-slate-500 text-xs sm:text-sm font-medium">本月支出 (元)</p>
                      <h2 className="text-xl sm:text-3xl font-bold text-slate-900 mt-1">¥ {summary.expense.toLocaleString()}</h2>
                  </div>
                  <div className="p-2 sm:p-3 bg-red-50 text-red-600 rounded-lg">
                      <TrendingDown size={20} />
                  </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">主要为维修与渠道佣金</p>
          </div>
      </div>

      <Card>
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg overflow-x-auto w-full sm:w-auto">
              {[
                  { id: 'income', label: '收入账单', color: 'emerald' },
                  { id: 'expense', label: '支出账单', color: 'red' },
                  { id: 'transactions', label: '支付流水', color: 'blue' },
                  { id: 'invoices', label: '发票管理', color: 'purple' }
              ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all whitespace-nowrap flex-1 sm:flex-none ${
                        activeTab === tab.id 
                        ? `bg-white shadow text-${tab.color}-600` 
                        : 'text-slate-500'
                    }`}
                  >
                      {tab.label}
                  </button>
              ))}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
             <Button variant="outline" size="sm" onClick={handleExport} className="w-full sm:w-auto">
               <Download size={14} className="mr-1 sm:mr-2" /> 导出Excel
             </Button>
          </div>
        </div>

        {activeTab === 'invoices' ? (
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="px-6 py-3">申请日期</th>
                        <th className="px-6 py-3">申请人</th>
                        <th className="px-6 py-3">发票抬头</th>
                        <th className="px-6 py-3">金额</th>
                        <th className="px-6 py-3">类型</th>
                        <th className="px-6 py-3">状态</th>
                        <th className="px-6 py-3 text-right">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                    {invoices.map(inv => (
                        <tr 
                            key={inv.id} 
                            className="hover:bg-slate-50 group cursor-pointer"
                            onClick={() => setViewInvoice(inv)}
                        >
                            <td className="px-6 py-4 text-slate-500">{inv.date}</td>
                            <td className="px-6 py-4 font-medium">{inv.tenant}</td>
                            <td className="px-6 py-4">
                                <div>{inv.title}</div>
                                {inv.taxId && <div className="text-xs text-slate-400 font-mono">{inv.taxId}</div>}
                            </td>
                            <td className="px-6 py-4 font-bold">¥ {inv.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 text-xs">
                                <span className="bg-purple-50 text-purple-600 px-2 py-1 rounded">{inv.type}</span>
                            </td>
                            <td className="px-6 py-4">
                                <Badge color={inv.status === 'issued' ? 'green' : 'yellow'}>
                                    {inv.status === 'issued' ? '已开票' : '待处理'}
                                </Badge>
                            </td>
                            <td className="px-6 py-4 text-right">
                                {inv.status === 'pending' ? (
                                    <Button size="sm" variant="primary" onClick={(e) => handleIssueInvoice(inv.id, e)}>
                                        <FileText size={14} className="mr-1" /> 确认开票
                                    </Button>
                                ) : (
                                    <Button size="sm" variant="outline" disabled>
                                        <Mail size={14} className="mr-1" /> 已发送
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        ) : activeTab === 'transactions' ? (
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="px-6 py-3">流水号</th>
                        <th className="px-6 py-3">关联账单</th>
                        <th className="px-6 py-3">付款人</th>
                        <th className="px-6 py-3">支付方式</th>
                        <th className="px-6 py-3">支付时间</th>
                        <th className="px-6 py-3">金额</th>
                        <th className="px-6 py-3">状态</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                    {transactions.map(trx => (
                        <tr key={trx.id} className="hover:bg-slate-50 group">
                            <td className="px-6 py-4 font-mono text-xs text-slate-500">{trx.id}</td>
                            <td className="px-6 py-4 text-xs font-mono">{trx.billId}</td>
                            <td className="px-6 py-4">{trx.payerName}</td>
                            <td className="px-6 py-4 flex items-center gap-2">
                                {trx.method === 'wechat' && <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs">微信支付</span>}
                                {trx.method === 'alipay' && <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">支付宝</span>}
                            </td>
                            <td className="px-6 py-4 text-slate-500">{trx.paidAt}</td>
                            <td className="px-6 py-4 font-bold text-slate-900">¥ {trx.amount.toLocaleString()}</td>
                            <td className="px-6 py-4">
                                <Badge color="green">支付成功</Badge>
                            </td>
                        </tr>
                    ))}
                    {transactions.length === 0 && (
                        <tr><td colSpan={7} className="text-center py-8 text-slate-400">暂无支付流水</td></tr>
                    )}
                </tbody>
            </table>
        ) : (
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                <tr>
                  <th className="px-6 py-4">账单号</th>
                  <th className="px-6 py-4">关联对象</th>
                  <th className="px-6 py-4">费用类型</th>
                  <th className="px-6 py-4">金额</th>
                  <th className="px-6 py-4">应收/付日期</th>
                  <th className="px-6 py-4">状态</th>
                  <th className="px-6 py-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {bills.map(bill => {
                  const status = getBillStatus(bill.status);
                  const isIncome = ['Rent', 'Utility', 'Deposit', 'LateFee', 'other'].includes(bill.type);
                  
                  if (activeTab === 'income' && !isIncome) return null;
                  if (activeTab === 'expense' && isIncome) return null;
                  
                  return (
                    <tr key={bill.id} className="hover:bg-slate-50 group animate-in fade-in">
                      <td className="px-6 py-4 font-mono text-slate-500">{bill.id}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium">{bill.tenantName}</div>
                        <div className="text-xs text-slate-500">{bill.propertyUnit}</div>
                      </td>
                      <td className="px-6 py-4">
                          {getBillType(bill.type)}
                          {bill.lateFeeAmount && bill.lateFeeAmount > 0 && (
                              <div className="text-[10px] text-red-500 font-medium">+ ¥{bill.lateFeeAmount} 滞纳金</div>
                          )}
                      </td>
                      <td className={`px-6 py-4 font-semibold ${activeTab === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {activeTab === 'income' ? '+' : '-'} ¥{(bill.amount + (bill.lateFeeAmount || 0)).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">{bill.dueDate}</td>
                      <td className="px-6 py-4">
                        <Badge color={status.color as any}>
                          {status.label}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        {bill.status !== 'paid' && (
                          <Button size="sm" variant="primary" onClick={() => handleMarkPaid(bill.id)}>
                             {activeTab === 'income' ? '确认收款' : '确认付款'}
                          </Button>
                        )}
                        {bill.status === 'paid' && (
                            <Button size="sm" variant="ghost" disabled>
                                <Receipt size={14} className="mr-1" /> 已核销
                            </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {bills.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-8 text-slate-400">暂无数据</td></tr>
                )}
              </tbody>
            </table>
        )}
      </Card>

      {/* Invoice Detail Drawer */}
      <Drawer
        isOpen={!!viewInvoice}
        onClose={() => setViewInvoice(null)}
        title="发票申请详情"
      >
          {viewInvoice && (
              <div className="space-y-6">
                  <div className="bg-purple-50 p-4 rounded-xl flex justify-between items-center">
                      <div>
                          <p className="text-xs text-purple-600 uppercase">当前状态</p>
                          <p className="text-lg font-bold text-purple-900">{viewInvoice.status === 'issued' ? '已开票' : '待处理'}</p>
                      </div>
                      {viewInvoice.status === 'issued' ? <CheckCircle2 className="text-green-500" size={32} /> : <AlertTriangle className="text-yellow-500" size={32} />}
                  </div>

                  <div className="space-y-4">
                      <h3 className="font-bold text-slate-900 border-b pb-2">基本信息</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                              <p className="text-slate-500">申请人</p>
                              <p className="font-medium">{viewInvoice.tenant}</p>
                          </div>
                          <div>
                              <p className="text-slate-500">申请时间</p>
                              <p className="font-medium">{viewInvoice.date}</p>
                          </div>
                          <div>
                              <p className="text-slate-500">发票类型</p>
                              <p className="font-medium">{viewInvoice.type}</p>
                          </div>
                          <div>
                              <p className="text-slate-500">开票金额</p>
                              <p className="font-bold text-blue-600">¥ {viewInvoice.amount.toLocaleString()}</p>
                          </div>
                      </div>
                  </div>

                  <div className="space-y-4">
                      <h3 className="font-bold text-slate-900 border-b pb-2">发票抬头信息</h3>
                      <div className="bg-slate-50 p-3 rounded-lg space-y-2 text-sm font-mono">
                          <div className="flex justify-between">
                              <span className="text-slate-500">抬头名称:</span>
                              <span className="text-slate-900">{viewInvoice.title}</span>
                          </div>
                          {viewInvoice.taxId && (
                              <div className="flex justify-between">
                                  <span className="text-slate-500">企业税号:</span>
                                  <span className="text-slate-900">{viewInvoice.taxId}</span>
                              </div>
                          )}
                          <div className="flex justify-between">
                              <span className="text-slate-500">接收邮箱:</span>
                              <span className="text-slate-900">{viewInvoice.email}</span>
                          </div>
                      </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                      {viewInvoice.status === 'pending' ? (
                          <>
                              <Button variant="outline" className="flex-1">驳回</Button>
                              <Button className="flex-1" onClick={() => handleIssueInvoice(viewInvoice.id)}>确认开票</Button>
                          </>
                      ) : (
                          <>
                              <Button variant="outline" className="flex-1">
                                  <Printer size={16} className="mr-2" /> 打印预览
                              </Button>
                              <Button className="flex-1">
                                  <Send size={16} className="mr-2" /> 重发邮件
                              </Button>
                          </>
                      )}
                  </div>
              </div>
          )}
      </Drawer>

      {/* Create Manual Bill Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="录入收支"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>取消</Button>
                <Button onClick={handleCreateBill}>确认保存</Button>
            </div>
        }
      >
          <div className="space-y-4">
              <Select 
                label="费用类型"
                value={newBill.type}
                onChange={(e) => setNewBill({...newBill, type: e.target.value})}
                options={[
                    { label: '租金 (收入)', value: 'Rent' },
                    { label: '水电费 (收入)', value: 'Utility' },
                    { label: '押金 (收入)', value: 'Deposit' },
                    { label: '维修费 (支出)', value: 'Repair' },
                    { label: '渠道佣金 (支出)', value: 'Commission' },
                    { label: '其他', value: 'other' },
                ]}
              />
              <div className="grid grid-cols-2 gap-4">
                  <Input 
                    label="金额 (元)" 
                    type="number" 
                    placeholder="0.00"
                    value={newBill.amount}
                    onChange={(e) => setNewBill({...newBill, amount: e.target.value})} 
                  />
                  <Input 
                    label="应收/付日期" 
                    type="date" 
                    value={newBill.dueDate}
                    onChange={(e) => setNewBill({...newBill, dueDate: e.target.value})}
                  />
              </div>
              <Select 
                label="关联租客/房源"
                value={newBill.tenantId}
                onChange={(e) => setNewBill({...newBill, tenantId: e.target.value})}
                options={tenants.map(t => ({
                    label: `${t.name} - ${properties.find(p=>p.id===t.propertyId)?.unitNumber}`,
                    value: t.id
                }))}
              />
          </div>
      </Modal>

      {/* Meter Reading Modal */}
      <Modal
        isOpen={isMeterModalOpen}
        onClose={() => setIsMeterModalOpen(false)}
        title="水电抄表录入"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsMeterModalOpen(false)}>取消</Button>
                <Button onClick={handleCreateMeterBill} variant="primary">生成账单</Button>
            </div>
        }
      >
         <div className="space-y-5">
             <Select 
                label="选择房源"
                required
                value={meterReading.propertyId}
                onChange={(e) => setMeterReading({
                    ...meterReading, 
                    propertyId: e.target.value
                })}
                options={properties.filter(p => p.status === 'occupied').map(p => ({
                    label: `${p.community} ${p.unitNumber} (${tenants.find(t=>t.propertyId===p.id)?.name})`,
                    value: p.id
                }))}
             />

             {meterReading.propertyId && (
                 <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                     <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                         <h3 className="text-blue-800 font-bold flex items-center gap-2 mb-3">
                             <Droplets size={18} /> 水表 (吨)
                         </h3>
                         <div className="grid grid-cols-2 gap-4">
                             <Input label="上次读数" value={meterReading.lastWater} disabled className="bg-slate-100 text-slate-500"/>
                             <Input label="本次读数" type="number" required value={meterReading.currWater} onChange={(e) => setMeterReading({...meterReading, currWater: e.target.value})} />
                         </div>
                     </div>
                     <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                         <h3 className="text-yellow-800 font-bold flex items-center gap-2 mb-3">
                             <Zap size={18} /> 电表 (度)
                         </h3>
                         <div className="grid grid-cols-2 gap-4">
                             <Input label="上次读数" value={meterReading.lastElec} disabled className="bg-slate-100 text-slate-500"/>
                             <Input label="本次读数" type="number" required value={meterReading.currElec} onChange={(e) => setMeterReading({...meterReading, currElec: e.target.value})} />
                         </div>
                     </div>
                 </div>
             )}
         </div>
      </Modal>
    </div>
  );
};

export default Finance;