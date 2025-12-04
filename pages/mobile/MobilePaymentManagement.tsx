import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '../../components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../../components/ui/table';
import { 
  Button 
} from '../../components/ui/button';
import { 
  Badge 
} from '../../components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../../components/ui/select';
import { 
  Input 
} from '../../components/ui/input';

interface PaymentRecord {
  id: string;
  contractId: string;
  tenantName: string;
  propertyName: string;
  amount: number;
  dueDate: string;
  paymentDate: string | null;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  paymentMethod: string | null;
  notes: string;
}

const MobilePaymentManagement: React.FC = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // 模拟数据
  useEffect(() => {
    const mockPayments: PaymentRecord[] = [
      {
        id: '1',
        contractId: 'CT001',
        tenantName: '张三',
        propertyName: '阳光公寓A栋101',
        amount: 2500,
        dueDate: '2024-01-10',
        paymentDate: '2024-01-08',
        status: 'paid',
        paymentMethod: '微信支付',
        notes: '按时缴纳'
      },
      {
        id: '2',
        contractId: 'CT002',
        tenantName: '李四',
        propertyName: '阳光公寓A栋102',
        amount: 2800,
        dueDate: '2024-01-10',
        paymentDate: null,
        status: 'overdue',
        paymentMethod: null,
        notes: '已催缴'
      },
      {
        id: '3',
        contractId: 'CT003',
        tenantName: '王五',
        propertyName: '阳光公寓B栋201',
        amount: 3200,
        dueDate: '2024-01-15',
        paymentDate: null,
        status: 'pending',
        paymentMethod: null,
        notes: '未到期'
      },
      {
        id: '4',
        contractId: 'CT004',
        tenantName: '赵六',
        propertyName: '阳光公寓B栋202',
        amount: 2900,
        dueDate: '2024-01-05',
        paymentDate: '2024-01-04',
        status: 'paid',
        paymentMethod: '银行卡',
        notes: '提前缴纳'
      }
    ];

    setTimeout(() => {
      setPayments(mockPayments);
      setLoading(false);
    }, 1000);
  }, []);

  // 过滤支付记录
  const filteredPayments = payments.filter(payment => {
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    const matchesSearch = payment.tenantName.includes(searchTerm) || 
                         payment.propertyName.includes(searchTerm) ||
                         payment.contractId.includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  // 获取状态徽章颜色
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="success">已支付</Badge>;
      case 'pending':
        return <Badge variant="secondary">待支付</Badge>;
      case 'overdue':
        return <Badge variant="destructive">逾期</Badge>;
      case 'cancelled':
        return <Badge variant="outline">已取消</Badge>;
      default:
        return <Badge variant="outline">未知</Badge>;
    }
  };

  // 处理催缴
  const handleRemind = (payment: PaymentRecord) => {
    alert(`已向租户 ${payment.tenantName} 发送催缴通知`);
    // 这里可以集成实际的催缴逻辑
  };

  // 处理支付确认
  const handleConfirmPayment = (payment: PaymentRecord) => {
    const updatedPayments = payments.map(p => 
      p.id === payment.id 
        ? { ...p, status: 'paid', paymentDate: new Date().toISOString().split('T')[0], paymentMethod: '手动确认' }
        : p
    );
    setPayments(updatedPayments);
    alert(`已确认支付记录 ${payment.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* 头部 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">支付管理</h1>
        <p className="text-gray-600">管理租户支付记录和催缴通知</p>
      </div>

      {/* 筛选和搜索 */}
      <Card className="mb-6">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
            <div className="flex-1">
              <Input
                placeholder="搜索租户、房产或合同号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待支付</SelectItem>
                <SelectItem value="paid">已支付</SelectItem>
                <SelectItem value="overdue">逾期</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">待支付金额</p>
                <p className="text-2xl font-bold text-red-600">
                  ¥{payments
                    .filter(p => p.status === 'pending' || p.status === 'overdue')
                    .reduce((sum, p) => sum + p.amount, 0)
                    .toLocaleString()}
                </p>
              </div>
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600 font-bold">!</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">本月已收</p>
                <p className="text-2xl font-bold text-green-600">
                  ¥{payments
                    .filter(p => p.status === 'paid')
                    .reduce((sum, p) => sum + p.amount, 0)
                    .toLocaleString()}
                </p>
              </div>
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-bold">¥</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">逾期记录</p>
                <p className="text-2xl font-bold text-orange-600">
                  {payments.filter(p => p.status === 'overdue').length}
                </p>
              </div>
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold">!</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 支付记录表格 */}
      <Card>
        <CardHeader>
          <CardTitle>支付记录</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>合同号</TableHead>
                  <TableHead>租户</TableHead>
                  <TableHead>房产</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>到期日</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{payment.contractId}</TableCell>
                    <TableCell>{payment.tenantName}</TableCell>
                    <TableCell>{payment.propertyName}</TableCell>
                    <TableCell>¥{payment.amount.toLocaleString()}</TableCell>
                    <TableCell>{payment.dueDate}</TableCell>
                    <TableCell>{getStatusBadge(payment.status)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {payment.status === 'overdue' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRemind(payment)}
                          >
                            催缴
                          </Button>
                        )}
                        {payment.status === 'pending' && (
                          <Button 
                            variant="default" 
                            size="sm"
                            onClick={() => handleConfirmPayment(payment)}
                          >
                            确认支付
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => navigate(`/mobile/tenant/contract/${payment.contractId}`)}
                        >
                          查看合同
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredPayments.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              暂无支付记录
            </div>
          )}
        </CardContent>
      </Card>

      {/* 快速操作按钮 */}
      <div className="fixed bottom-6 right-6 space-y-2">
        <Button 
          className="rounded-full w-12 h-12 shadow-lg"
          onClick={() => alert('批量催缴功能开发中...')}
        >
          📧
        </Button>
        <Button 
          className="rounded-full w-12 h-12 shadow-lg"
          onClick={() => navigate('/mobile/contract/new')}
        >
          +
        </Button>
      </div>
    </div>
  );
};

export default MobilePaymentManagement;