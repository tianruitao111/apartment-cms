import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  RefreshCw,
  Download,
  Filter,
  Search,
  Plus,
  Wallet,
  Receipt,
  ShieldCheck,
  BarChart3,
  Users,
  Building2,
  PhoneCall,
  Mail,
  FileText,
  BadgeDollarSign,
  Zap
} from 'lucide-react';
import { Card, Button, Badge, Input, Modal, Select, Drawer } from '../components/UI';
import { api } from '../services/api';

const PaymentManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'refunds' | 'collections' | 'reconciliation'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Payment Data State
  const [paymentStats, setPaymentStats] = useState({
    totalRevenue: 0,
    pendingPayments: 0,
    successfulPayments: 0,
    failedPayments: 0
  });
  
  const [paymentOrders, setPaymentOrders] = useState([]);
  const [refundRequests, setRefundRequests] = useState([]);
  const [collectionTasks, setCollectionTasks] = useState([]);
  const [reconciliationRecords, setReconciliationRecords] = useState([]);

  // Filter State
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'quarter'>('month');
  const [paymentMethod, setPaymentMethod] = useState<'all' | 'wechat' | 'alipay'>('all');
  const [paymentStatus, setPaymentStatus] = useState<'all' | 'pending' | 'success' | 'failed' | 'refunded'>('all');

  // Modal/Drawer States
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [viewDetails, setViewDetails] = useState<any>(null);

  // Form States
  const [refundForm, setRefundForm] = useState({
    amount: '',
    reason: '',
    description: ''
  });

  const [collectionForm, setCollectionForm] = useState({
    tenantId: '',
    method: 'sms',
    message: ''
  });

  // Fetch Payment Data
  const fetchPaymentData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, ordersRes, refundsRes, collectionsRes, reconciliationRes] = await Promise.all([
        api.payment.getStats(),
        api.payment.listOrders(),
        api.payment.listRefunds(),
        api.collection.listTasks(),
        api.reconciliation.listRecords()
      ]);

      if (statsRes.success) setPaymentStats(statsRes.data);
      if (ordersRes.success) setPaymentOrders(ordersRes.data);
      if (refundsRes.success) setRefundRequests(refundsRes.data);
      if (collectionsRes.success) setCollectionTasks(collectionsRes.data);
      if (reconciliationRes.success) setReconciliationRecords(reconciliationRes.data);

    } catch (error) {
      console.error("Failed to load payment data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentData();
  }, []);

  // Filter Functions
  const filteredOrders = paymentOrders.filter((order: any) => {
    const matchesSearch = !searchQuery || 
      order.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesMethod = paymentMethod === 'all' || order.paymentMethod === paymentMethod;
    const matchesStatus = paymentStatus === 'all' || order.status === paymentStatus;
    
    return matchesSearch && matchesMethod && matchesStatus;
  });

  // Action Handlers
  const handleInitiateRefund = (order: any) => {
    setSelectedOrder(order);
    setRefundForm({
      amount: order.amount.toString(),
      reason: '',
      description: ''
    });
    setIsRefundModalOpen(true);
  };

  const handleSubmitRefund = async () => {
    if (!refundForm.amount || !refundForm.reason) {
      alert("请填写退款金额和原因");
      return;
    }

    try {
      const res = await api.payment.createRefund({
        orderId: selectedOrder.orderId,
        amount: Number(refundForm.amount),
        reason: refundForm.reason,
        description: refundForm.description
      });

      if (res.success) {
        alert("退款申请已提交");
        setIsRefundModalOpen(false);
        setSelectedOrder(null);
        fetchPaymentData(); // Refresh data
      }
    } catch (error) {
      alert("退款申请失败");
    }
  };

  const handleSendCollection = async (task: any) => {
    setSelectedOrder(task);
    setIsCollectionModalOpen(true);
  };

  const handleSubmitCollection = async () => {
    try {
      const res = await api.collection.sendNotification({
        tenantId: collectionForm.tenantId,
        method: collectionForm.method,
        message: collectionForm.message
      });

      if (res.success) {
        alert("催收通知已发送");
        setIsCollectionModalOpen(false);
        fetchPaymentData();
      }
    } catch (error) {
      alert("发送失败");
    }
  };

  const handleReconcileNow = async () => {
    try {
      const res = await api.reconciliation.generateReport();
      if (res.success) {
        alert("对账报告已生成");
        fetchPaymentData();
      }
    } catch (error) {
      alert("对账失败");
    }
  };

  // Helper Functions
  const getPaymentStatusConfig = (status: string) => {
    switch (status) {
      case 'success': return { label: '支付成功', color: 'green', icon: CheckCircle };
      case 'pending': return { label: '待支付', color: 'yellow', icon: Clock };
      case 'failed': return { label: '支付失败', color: 'red', icon: AlertTriangle };
      case 'refunded': return { label: '已退款', color: 'blue', icon: RefreshCw };
      default: return { label: status, color: 'gray', icon: Clock };
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'wechat': return <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"><span className="text-white text-xs">微</span></div>;
      case 'alipay': return <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center"><span className="text-white text-xs">支</span></div>;
      default: return <div className="w-4 h-4 bg-gray-400 rounded-full"></div>;
    }
  };

  if (isLoading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
        <RefreshCw className="animate-spin text-blue-500" size={32} />
        <p>正在加载支付数据...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">支付管理中心</h1>
          <p className="text-slate-500 text-sm mt-1">全面管理支付、退款、催收和对账业务</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={handleReconcileNow}>
            <RefreshCw size={16} className="mr-1" /> 立即对账
          </Button>
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-1" /> 导出报表
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-lg overflow-x-auto">
        {[
          { id: 'overview', label: '支付概览', icon: BarChart3 },
          { id: 'orders', label: '支付订单', icon: CreditCard },
          { id: 'refunds', label: '退款管理', icon: RefreshCw },
          { id: 'collections', label: '催收管理', icon: PhoneCall },
          { id: 'reconciliation', label: '对账管理', icon: FileText }
        ].map(tab => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <IconComponent size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==================== OVERVIEW TAB ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card className="p-4 sm:p-6 border-t-4 border-t-green-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 text-sm">累计收入</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">¥{paymentStats.totalRevenue.toLocaleString()}</h3>
                </div>
                <div className="p-2 sm:p-3 bg-green-50 text-green-600 rounded-lg">
                  <TrendingUp size={20} />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">较上月增长 12.5%</p>
            </Card>

            <Card className="p-4 sm:p-6 border-t-4 border-t-yellow-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 text-sm">待收金额</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">¥{paymentStats.pendingPayments.toLocaleString()}</h3>
                </div>
                <div className="p-2 sm:p-3 bg-yellow-50 text-yellow-600 rounded-lg">
                  <Clock size={20} />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">{collectionTasks.length} 笔待催收</p>
            </Card>

            <Card className="p-4 sm:p-6 border-t-4 border-t-blue-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 text-sm">成功支付</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{paymentStats.successfulPayments}</h3>
                </div>
                <div className="p-2 sm:p-3 bg-blue-50 text-blue-600 rounded-lg">
                  <CheckCircle size={20} />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">成功率 98.2%</p>
            </Card>

            <Card className="p-4 sm:p-6 border-t-4 border-t-red-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 text-sm">退款申请</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{refundRequests.length}</h3>
                </div>
                <div className="p-2 sm:p-3 bg-red-50 text-red-600 rounded-lg">
                  <AlertTriangle size={20} />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">{refundRequests.filter((r: any) => r.status === 'pending').length} 笔待处理</p>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4 sm:p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <CreditCard size={20} className="text-blue-500" /> 最近支付订单
              </h3>
              <div className="space-y-3">
                {paymentOrders.slice(0, 5).map((order: any) => (
                  <div key={order.orderId} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50 cursor-pointer"
                    onClick={() => setViewDetails(order)}>
                    <div className="flex items-center gap-3">
                      {getPaymentMethodIcon(order.paymentMethod)}
                      <div>
                        <p className="font-medium text-slate-900">{order.tenantName}</p>
                        <p className="text-xs text-slate-500">{order.orderId}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">¥{order.amount.toLocaleString()}</p>
                      <Badge color={getPaymentStatusConfig(order.status).color as any} size="sm">
                        {getPaymentStatusConfig(order.status).label}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4 sm:p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <PhoneCall size={20} className="text-orange-500" /> 催收任务提醒
              </h3>
              <div className="space-y-3">
                {collectionTasks.slice(0, 3).map((task: any) => (
                  <div key={task.id} className="p-3 border border-orange-100 bg-orange-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-orange-900">{task.tenantName}</p>
                        <p className="text-xs text-orange-600">逾期 {task.overdueDays} 天</p>
                      </div>
                      <Badge color="orange">¥{task.amount.toLocaleString()}</Badge>
                    </div>
                    <Button size="sm" variant="outline" className="w-full" onClick={() => handleSendCollection(task)}>
                      <Mail size={14} className="mr-1" /> 发送催收通知
                    </Button>
                  </div>
                ))}
                {collectionTasks.length === 0 && (
                  <div className="text-center py-4 text-slate-400">暂无催收任务</div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ==================== ORDERS TAB ==================== */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="搜索租客姓名或订单号..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={<Search size={16} />}
                />
              </div>
              <div className="flex gap-2">
                <Select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  options={[
                    { label: '全部支付方式', value: 'all' },
                    { label: '微信支付', value: 'wechat' },
                    { label: '支付宝', value: 'alipay' }
                  ]}
                  size="sm"
                />
                <Select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as any)}
                  options={[
                    { label: '全部状态', value: 'all' },
                    { label: '待支付', value: 'pending' },
                    { label: '支付成功', value: 'success' },
                    { label: '支付失败', value: 'failed' },
                    { label: '已退款', value: 'refunded' }
                  ]}
                  size="sm"
                />
              </div>
            </div>
          </Card>

          {/* Orders Table */}
          <Card>
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">订单号</th>
                  <th className="px-6 py-3">租客</th>
                  <th className="px-6 py-3">支付方式</th>
                  <th className="px-6 py-3">金额</th>
                  <th className="px-6 py-3">创建时间</th>
                  <th className="px-6 py-3">状态</th>
                  <th className="px-6 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredOrders.map((order: any) => {
                  const statusConfig = getPaymentStatusConfig(order.status);
                  return (
                    <tr key={order.orderId} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-slate-600">{order.orderId}</td>
                      <td className="px-6 py-4 font-medium">{order.tenantName}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getPaymentMethodIcon(order.paymentMethod)}
                          <span>{order.paymentMethod === 'wechat' ? '微信支付' : '支付宝'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">¥{order.amount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-slate-500">{order.createdAt}</td>
                      <td className="px-6 py-4">
                        <Badge color={statusConfig.color as any}>
                          {statusConfig.label}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => setViewDetails(order)}>
                            详情
                          </Button>
                          {order.status === 'success' && (
                            <Button size="sm" variant="secondary" onClick={() => handleInitiateRefund(order)}>
                              退款
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                      {searchQuery ? '没有找到匹配的订单' : '暂无支付订单'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* ==================== REFUNDS TAB ==================== */}
      {activeTab === 'refunds' && (
        <div className="space-y-6">
          <Card>
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">退款单号</th>
                  <th className="px-6 py-3">原订单号</th>
                  <th className="px-6 py-3">租客</th>
                  <th className="px-6 py-3">退款金额</th>
                  <th className="px-6 py-3">申请时间</th>
                  <th className="px-6 py-3">状态</th>
                  <th className="px-6 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {refundRequests.map((refund: any) => (
                  <tr key={refund.refundId} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-slate-600">{refund.refundId}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{refund.orderId}</td>
                    <td className="px-6 py-4 font-medium">{refund.tenantName}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">¥{refund.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-500">{refund.createdAt}</td>
                    <td className="px-6 py-4">
                      <Badge color={refund.status === 'pending' ? 'yellow' : refund.status === 'approved' ? 'green' : 'red'}>
                        {refund.status === 'pending' ? '待审核' : refund.status === 'approved' ? '已通过' : '已拒绝'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {refund.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="primary">通过</Button>
                          <Button size="sm" variant="outline">拒绝</Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {refundRequests.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">暂无退款申请</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* ==================== COLLECTIONS TAB ==================== */}
      {activeTab === 'collections' && (
        <div className="space-y-6">
          <Card>
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">租客</th>
                  <th className="px-6 py-3">房源</th>
                  <th className="px-6 py-3">逾期金额</th>
                  <th className="px-6 py-3">逾期天数</th>
                  <th className="px-6 py-3">最后通知</th>
                  <th className="px-6 py-3">催收级别</th>
                  <th className="px-6 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {collectionTasks.map((task: any) => (
                  <tr key={task.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">{task.tenantName}</td>
                    <td className="px-6 py-4 text-slate-500">{task.propertyName}</td>
                    <td className="px-6 py-4 font-bold text-red-600">¥{task.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <Badge color={task.overdueDays > 30 ? 'red' : task.overdueDays > 15 ? 'orange' : 'yellow'}>
                        {task.overdueDays} 天
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{task.lastNotification || '未通知'}</td>
                    <td className="px-6 py-4">
                      <Badge color={task.level === 3 ? 'red' : task.level === 2 ? 'orange' : 'yellow'}>
                        {task.level === 1 ? '初级' : task.level === 2 ? '中级' : '高级'}催收
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button size="sm" onClick={() => handleSendCollection(task)}>
                        <Mail size={14} className="mr-1" /> 发送通知
                      </Button>
                    </td>
                  </tr>
                ))}
                {collectionTasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">暂无催收任务</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* ==================== RECONCILIATION TAB ==================== */}
      {activeTab === 'reconciliation' && (
        <div className="space-y-6">
          <Card>
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">对账日期</th>
                  <th className="px-6 py-3">支付渠道</th>
                  <th className="px-6 py-3">系统收入</th>
                  <th className="px-6 py-3">渠道收入</th>
                  <th className="px-6 py-3">差异金额</th>
                  <th className="px-6 py-3">对账状态</th>
                  <th className="px-6 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reconciliationRecords.map((record: any) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">{record.date}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getPaymentMethodIcon(record.channel)}
                        <span>{record.channel === 'wechat' ? '微信支付' : '支付宝'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">¥{record.systemAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">¥{record.channelAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold">
                      <span className={record.difference === 0 ? 'text-green-600' : 'text-red-600'}>
                        {record.difference === 0 ? '¥0' : `¥${Math.abs(record.difference).toLocaleString()}`}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge color={record.status === 'matched' ? 'green' : 'red'}>
                        {record.status === 'matched' ? '已匹配' : '差异发现'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button size="sm" variant="outline">查看详情</Button>
                    </td>
                  </tr>
                ))}
                {reconciliationRecords.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">暂无对账记录</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* Refund Modal */}
      <Modal
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        title="申请退款"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsRefundModalOpen(false)}>取消</Button>
            <Button onClick={handleSubmitRefund}>确认退款</Button>
          </div>
        }
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <h4 className="font-bold text-slate-900 mb-2">订单信息</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">租客:</span>
                  <p className="font-medium">{selectedOrder.tenantName}</p>
                </div>
                <div>
                  <span className="text-slate-500">订单金额:</span>
                  <p className="font-bold">¥{selectedOrder.amount.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-slate-500">支付方式:</span>
                  <p>{selectedOrder.paymentMethod === 'wechat' ? '微信支付' : '支付宝'}</p>
                </div>
                <div>
                  <span className="text-slate-500">支付时间:</span>
                  <p>{selectedOrder.paidAt}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Input
                label="退款金额 (元)"
                type="number"
                value={refundForm.amount}
                onChange={(e) => setRefundForm({...refundForm, amount: e.target.value})}
                max={selectedOrder.amount}
              />
              <Select
                label="退款原因"
                value={refundForm.reason}
                onChange={(e) => setRefundForm({...refundForm, reason: e.target.value})}
                options={[
                  { label: '请选择退款原因', value: '' },
                  { label: '租客退租', value: 'tenant_move_out' },
                  { label: '重复支付', value: 'duplicate_payment' },
                  { label: '金额错误', value: 'amount_error' },
                  { label: '其他原因', value: 'other' }
                ]}
              />
              <Input
                label="退款说明"
                placeholder="选填，详细说明退款原因"
                value={refundForm.description}
                onChange={(e) => setRefundForm({...refundForm, description: e.target.value})}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Collection Modal */}
      <Modal
        isOpen={isCollectionModalOpen}
        onClose={() => setIsCollectionModalOpen(false)}
        title="发送催收通知"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsCollectionModalOpen(false)}>取消</Button>
            <Button onClick={handleSubmitCollection}>发送通知</Button>
          </div>
        }
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h4 className="font-bold text-orange-900 mb-2">催收信息</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-orange-600">租客:</span>
                  <p className="font-medium">{selectedOrder.tenantName}</p>
                </div>
                <div>
                  <span className="text-orange-600">逾期金额:</span>
                  <p className="font-bold">¥{selectedOrder.amount.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-orange-600">逾期天数:</span>
                  <p>{selectedOrder.overdueDays} 天</p>
                </div>
                <div>
                  <span className="text-orange-600">催收级别:</span>
                  <p>{selectedOrder.level === 1 ? '初级' : selectedOrder.level === 2 ? '中级' : '高级'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Select
                label="通知方式"
                value={collectionForm.method}
                onChange={(e) => setCollectionForm({...collectionForm, method: e.target.value})}
                options={[
                  { label: '短信通知', value: 'sms' },
                  { label: '微信通知', value: 'wechat' },
                  { label: '电话通知', value: 'phone' },
                  { label: '邮件通知', value: 'email' }
                ]}
              />
              <Input
                label="通知内容"
                placeholder="自定义催收通知内容"
                value={collectionForm.message}
                onChange={(e) => setCollectionForm({...collectionForm, message: e.target.value})}
                multiline
                rows={3}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Order Details Drawer */}
      <Drawer
        isOpen={!!viewDetails}
        onClose={() => setViewDetails(null)}
        title="订单详情"
      >
        {viewDetails && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl">
              <div className="flex justify-between items-center mb-4">
                <Badge color={getPaymentStatusConfig(viewDetails.status).color as any} size="lg">
                  {getPaymentStatusConfig(viewDetails.status).label}
                </Badge>
                <span className="text-2xl font-bold text-slate-900">¥{viewDetails.amount.toLocaleString()}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">订单号</p>
                  <p className="font-mono font-medium">{viewDetails.orderId}</p>
                </div>
                <div>
                  <p className="text-slate-500">支付方式</p>
                  <div className="flex items-center gap-2">
                    {getPaymentMethodIcon(viewDetails.paymentMethod)}
                    <span>{viewDetails.paymentMethod === 'wechat' ? '微信支付' : '支付宝'}</span>
                  </div>
                </div>
                <div>
                  <p className="text-slate-500">创建时间</p>
                  <p>{viewDetails.createdAt}</p>
                </div>
                <div>
                  <p className="text-slate-500">支付时间</p>
                  <p>{viewDetails.paidAt || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-500">租客信息</p>
                  <p className="font-medium">{viewDetails.tenantName}</p>
                </div>
              </div>
            </div>

            {viewDetails.status === 'success' && (
              <Button className="w-full" onClick={() => handleInitiateRefund(viewDetails)}>
                申请退款
              </Button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default PaymentManagement;