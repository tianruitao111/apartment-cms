import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Users, Phone, Mail, MapPin, Calendar, Clock, CheckCircle, XCircle, Edit, Trash2, AlertTriangle, BarChart3, DollarSign, Home } from 'lucide-react';
import { Card, Button, Badge, Section, LoadingSpinner } from '../../../components/UI';
import { api } from '../../../services/api';
import { Merchant } from '../../../types';

const MobileAdminMerchantDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch merchant details
  useEffect(() => {
    const fetchMerchantDetail = async () => {
      if (!id) {
        navigate('/mobile/admin/merchants');
        return;
      }

      try {
        setIsLoading(true);
        const response = await api.merchant.get(id);
        if (response.success && response.data) {
          setMerchant(response.data);
        } else {
          alert('获取商家详情失败');
          navigate('/mobile/admin/merchants');
        }
      } catch (error) {
        console.error('Failed to fetch merchant detail:', error);
        alert('获取商家详情失败');
        navigate('/mobile/admin/merchants');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMerchantDetail();
  }, [id, navigate]);

  // Handle delete merchant
  const handleDelete = async () => {
    if (!merchant) return;

    if (confirm(`确定要删除商户 "${merchant.name}" 吗？此操作不可恢复。`)) {
      try {
        setIsDeleting(true);
        const response = await api.merchant.delete(merchant.id);
        if (response.success) {
          alert('商户已删除');
          navigate('/mobile/admin/merchants');
        } else {
          alert('删除失败：' + (response.message || '未知错误'));
        }
      } catch (error) {
        console.error('Failed to delete merchant:', error);
        alert('删除失败，请稍后重试');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  // Handle edit merchant
  const handleEdit = () => {
    if (!merchant) return;
    navigate(`/mobile/admin/merchants/edit/${merchant.id}`);
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={48} className="text-yellow-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700 mb-2">商家不存在</h3>
          <Button onClick={() => navigate('/mobile/admin/merchants')}>
            返回商家列表
          </Button>
        </div>
      </div>
    );
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge color="green">已激活</Badge>;
      case 'pending':
        return <Badge color="blue">待审核</Badge>;
      case 'inactive':
        return <Badge color="gray">已停用</Badge>;
      default:
        return <Badge color="gray">未知</Badge>;
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'pending':
        return <Clock size={16} className="text-blue-600" />;
      case 'inactive':
        return <XCircle size={16} className="text-gray-600" />;
      default:
        return null;
    }
  };

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return '未设置';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-10 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-slate-900">商家详情</h1>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="ghost" onClick={handleEdit}>
              <Edit size={16} className="text-blue-600" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDelete} isLoading={isDeleting}>
              <Trash2 size={16} className="text-red-600" />
            </Button>
          </div>
        </div>
      </div>

      {/* Merchant Profile */}
      <div className="p-4">
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Building2 size={24} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">{merchant.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-slate-600">{merchant.plan || '未设置'}</span>
                {getStatusBadge(merchant.status || 'pending')}
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-slate-400" />
              <span className="text-sm text-slate-600">联系人：{merchant.contact || '未设置'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-slate-400" />
              <span className="text-sm text-slate-600">电话：{merchant.phone || '未设置'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={16} className="text-slate-400" />
              <span className="text-sm text-slate-600">邮箱：{merchant.email || '未设置'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin size={16} className="text-slate-400 mt-0.5" />
              <span className="text-sm text-slate-600">地址：{merchant.address || '未设置'}</span>
            </div>
          </div>

          {/* Expiry Info */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-400" />
              <span className="text-sm text-slate-600">到期日期：{formatDate(merchant.expiryDate)}</span>
            </div>
            {merchant.expiryDate && new Date(merchant.expiryDate) < new Date() && (
              <div className="flex items-center gap-2 mt-2 text-sm text-red-600">
                <AlertTriangle size={14} />
                <span>套餐已过期</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Resource Stats */}
      <div className="p-4">
        <Section title="资源统计" className="mb-4">
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <Home size={24} className="text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">{merchant.propertyCount || 0}</h3>
              <p className="text-sm text-slate-600">已使用房源</p>
              <div className="text-xs text-slate-500 mt-1">
                上限：{merchant.propertyLimit || 100}间
              </div>
            </Card>

            <Card className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <Users size={24} className="text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">{merchant.tenantCount || 0}</h3>
              <p className="text-sm text-slate-600">已使用租客</p>
              <div className="text-xs text-slate-500 mt-1">
                上限：{merchant.tenantLimit || 500}人
              </div>
            </Card>
          </div>
        </Section>
      </div>

      {/* Financial Overview */}
      <div className="p-4">
        <Section title="财务概览" className="mb-4">
          <Card className="p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <DollarSign size={16} className="text-green-600" />
                  <span className="text-sm text-slate-600">本月收入</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">¥ 0.00</h3>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 size={16} className="text-blue-600" />
                  <span className="text-sm text-slate-600">本月支出</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">¥ 0.00</h3>
              </div>
            </div>
          </Card>
        </Section>
      </div>

      {/* Recent Activities */}
      <div className="p-4">
        <Section title="最近活动" className="mb-4">
          <Card className="p-4">
            <div className="text-center py-8">
              <Clock size={48} className="text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700 mb-2">暂无活动记录</h3>
              <p className="text-sm text-slate-500">该商家暂无活动记录</p>
            </div>
          </Card>
        </Section>
      </div>

      {/* Quick Actions */}
      <div className="p-4">
        <Section title="快捷操作" className="mb-4">
          <div className="grid grid-cols-2 gap-3">
            <Button className="w-full">
              <Calendar size={16} className="mr-2" />
              续费套餐
            </Button>
            <Button className="w-full" variant="secondary">
              <BarChart3 size={16} className="mr-2" />
              查看报表
            </Button>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default MobileAdminMerchantDetail;