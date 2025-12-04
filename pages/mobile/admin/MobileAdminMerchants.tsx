import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Search, Filter, Plus, Edit, Trash2, CheckCircle, XCircle, Clock, Building2, Phone } from 'lucide-react';
import { Card, Button, Badge, Input, Modal, Select } from '../../../components/UI';
import { api } from '../../../services/api';
import { Merchant } from '../../../types';

const MobileAdminMerchants: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'pending' | 'inactive'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentMerchant, setCurrentMerchant] = useState<Partial<Merchant> | null>(null);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  
  // Fetch merchants from API
  useEffect(() => {
    const fetchMerchants = async () => {
      try {
        setIsLoading(true);
        const response = await api.merchant.list();
        if (response.success && response.data) {
          setMerchants(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch merchants:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchMerchants();
  }, []);
  
  const filteredMerchants = merchants.filter(merchant => {
    const matchesSearch = merchant.name.includes(searchTerm) || merchant.contact?.includes(searchTerm) || '';
    const matchesStatus = activeFilter === 'all' || merchant.status === activeFilter;
    return matchesSearch && matchesStatus;
  });
  
  const handleAddMerchant = () => {
    setIsEditing(false);
    setCurrentMerchant(null);
    setIsAddModalOpen(true);
  };
  
  const handleEditMerchant = (merchant: Merchant) => {
    setIsEditing(true);
    setCurrentMerchant(merchant);
    setIsAddModalOpen(true);
  };
  
  const handleDeleteMerchant = async (id: string) => {
    if (confirm('确定要删除该商户吗？')) {
      try {
        setIsLoading(true);
        const response = await api.merchant.delete(id);
        if (response.success) {
          setMerchants(prev => prev.filter(m => m.id !== id));
          alert('商户已删除');
        } else {
          alert('删除失败：' + (response.message || '未知错误'));
        }
      } catch (error) {
        console.error('Failed to delete merchant:', error);
        alert('删除失败，请稍后重试');
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  const handleSaveMerchant = async () => {
    try {
      setIsLoading(true);
      
      if (!currentMerchant?.name || !currentMerchant?.contact || !currentMerchant?.phone) {
        alert('请填写完整的商户信息');
        setIsLoading(false);
        return;
      }
      
      let response;
      if (isEditing && currentMerchant.id) {
        // Update existing merchant
        response = await api.merchant.update(currentMerchant.id, currentMerchant);
      } else {
        // Create new merchant
        response = await api.merchant.create(currentMerchant as Partial<Merchant>);
      }
      
      if (response.success && response.data) {
        if (isEditing && currentMerchant.id) {
          // Update in state
          setMerchants(prev => prev.map(m => m.id === currentMerchant.id ? response.data! : m));
        } else {
          // Add to state
          setMerchants(prev => [...prev, response.data!]);
        }
        setIsAddModalOpen(false);
        alert(isEditing ? '商户信息已更新' : '商户已添加');
      } else {
        alert(isEditing ? '更新失败：' + (response.message || '未知错误') : '添加失败：' + (response.message || '未知错误'));
      }
    } catch (error) {
      console.error('Failed to save merchant:', error);
      alert(isEditing ? '更新失败，请稍后重试' : '添加失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };
  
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
          <h1 className="text-xl font-bold text-slate-900">商户管理</h1>
        </div>
        
        {/* Search */}
        <div className="relative mt-3">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="搜索商户名称或联系人" 
            className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {/* Filter */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
          {[
            { id: 'all', label: '全部' },
            { id: 'active', label: '已激活' },
            { id: 'pending', label: '待审核' },
            { id: 'inactive', label: '已停用' }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id as any)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeFilter === filter.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Action Button */}
      <div className="p-4">
        <Button className="w-full" onClick={handleAddMerchant}>
          <Plus size={18} className="mr-2" /> 添加商户
        </Button>
      </div>
      
      {/* Merchants List */}
      <div className="p-4">
        <div className="space-y-3">
          {filteredMerchants.length === 0 ? (
            <div className="bg-white p-8 rounded-xl text-center">
              <Users size={48} className="text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700 mb-2">暂无商户数据</h3>
              <p className="text-sm text-slate-500">当前筛选条件下没有商户数据</p>
            </div>
          ) : (
            filteredMerchants.map(merchant => (
              <Card key={merchant.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/mobile/admin/merchants/${merchant.id}`)}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <Building2 size={24} className="text-blue-600" />
                    <div>
                      <h4 className="font-bold text-slate-900">{merchant.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-slate-600">{merchant.plan || '未设置'}</span>
                        {getStatusBadge(merchant.status || 'pending')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost" onClick={(e) => {
                      e.stopPropagation();
                      handleEditMerchant(merchant);
                    }}>
                      <Edit size={16} className="text-blue-600" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteMerchant(merchant.id);
                    }}>
                      <Trash2 size={16} className="text-red-600" />
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm text-slate-600 mb-3">
                  <div className="flex items-center gap-1">
                    <Users size={14} className="text-slate-400" />
                    <span>联系人：{merchant.contact || '未设置'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone size={14} className="text-slate-400" />
                    <span>{merchant.phone || '未设置'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Building2 size={14} className="text-slate-400" />
                    <span>房源：{merchant.propertyCount || 0}间</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users size={14} className="text-slate-400" />
                    <span>租客：{merchant.tenantCount || 0}人</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={14} className="text-slate-400" />
                  <span className="text-slate-600">到期时间：{merchant.expiryDate ? new Date(merchant.expiryDate).toISOString().split('T')[0] : '未设置'}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
      
      {/* Add/Edit Merchant Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={isEditing ? '编辑商户' : '添加商户'}
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveMerchant} isLoading={isLoading}>
              {isEditing ? '保存' : '添加'}
            </Button>
          </div>
        }
        className="max-w-lg"
      >
        <div className="space-y-4">
          {/* Basic Info */}
          <div className="border-b pb-4">
            <h3 className="text-sm font-medium text-slate-700 mb-3">基本信息</h3>
            
            <Input 
              label="商户名称"
              placeholder="请输入商户名称"
              value={currentMerchant?.name || ''}
              onChange={(e) => setCurrentMerchant(prev => ({...prev, name: e.target.value}))}
              required
              error={!currentMerchant?.name && isEditing ? '商户名称不能为空' : ''}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="联系人"
                placeholder="请输入联系人姓名"
                value={currentMerchant?.contact || ''}
                onChange={(e) => setCurrentMerchant(prev => ({...prev, contact: e.target.value}))}
                required
                error={!currentMerchant?.contact && isEditing ? '联系人不能为空' : ''}
              />
              
              <Input 
                label="联系电话"
                placeholder="请输入联系电话"
                value={currentMerchant?.phone || ''}
                onChange={(e) => setCurrentMerchant(prev => ({...prev, phone: e.target.value}))}
                required
                error={!currentMerchant?.phone && isEditing ? '联系电话不能为空' : ''}
              />
            </div>
            
            <Input 
              label="邮箱"
              placeholder="请输入邮箱地址"
              value={currentMerchant?.email || ''}
              onChange={(e) => setCurrentMerchant(prev => ({...prev, email: e.target.value}))}
              type="email"
              error={currentMerchant?.email && !/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(currentMerchant.email) ? '邮箱格式不正确' : ''}
            />
            
            <Input 
              label="商户地址"
              placeholder="请输入商户地址"
              value={currentMerchant?.address || ''}
              onChange={(e) => setCurrentMerchant(prev => ({...prev, address: e.target.value}))}
              multiline
              rows={3}
            />
            
            <Input 
              label="商户描述"
              placeholder="请输入商户描述"
              value={currentMerchant?.description || ''}
              onChange={(e) => setCurrentMerchant(prev => ({...prev, description: e.target.value}))}
              multiline
              rows={3}
            />
          </div>
          
          {/* Plan & Status */}
          <div className="border-b pb-4">
            <h3 className="text-sm font-medium text-slate-700 mb-3">套餐与状态</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <Select 
                label="套餐类型"
                value={currentMerchant?.plan || 'BASIC'}
                onChange={(e) => setCurrentMerchant(prev => ({...prev, plan: e.target.value}))}
                options={[
                  { label: '基础版', value: 'BASIC' },
                  { label: '标准版', value: 'STANDARD' },
                  { label: '专业版', value: 'PROFESSIONAL' },
                  { label: '企业版', value: 'ENTERPRISE' }
                ]}
              />
              
              <Select 
                label="状态"
                value={currentMerchant?.status || 'pending'}
                onChange={(e) => setCurrentMerchant(prev => ({...prev, status: e.target.value}))}
                options={[
                  { label: '待审核', value: 'pending' },
                  { label: '已激活', value: 'active' },
                  { label: '已停用', value: 'inactive' }
                ]}
              />
            </div>
            
            <Input 
              label="到期日期"
              placeholder="请选择到期日期"
              value={currentMerchant?.expiryDate ? new Date(currentMerchant.expiryDate).toISOString().split('T')[0] : ''}
              onChange={(e) => setCurrentMerchant(prev => ({...prev, expiryDate: e.target.value}))}
              type="date"
            />
          </div>
          
          {/* Limits */}
          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-3">资源限制</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="房源限制"
                placeholder="请输入房源限制"
                value={currentMerchant?.propertyLimit?.toString() || '100'}
                onChange={(e) => setCurrentMerchant(prev => ({...prev, propertyLimit: parseInt(e.target.value) || 100}))}
                type="number"
              />
              
              <Input 
                label="租客限制"
                placeholder="请输入租客限制"
                value={currentMerchant?.tenantLimit?.toString() || '500'}
                onChange={(e) => setCurrentMerchant(prev => ({...prev, tenantLimit: parseInt(e.target.value) || 500}))}
                type="number"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MobileAdminMerchants;