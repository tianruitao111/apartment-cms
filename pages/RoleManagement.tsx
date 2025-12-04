import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Plus, Edit, Trash2, Search, Filter, CheckCircle, XCircle } from 'lucide-react';
import { Card, Button, Input, Modal, Select, Badge } from '../components/UI';
import { RootState, AppDispatch } from '../store';
import { 
  loadRolesStart, 
  loadPermissionsStart, 
  createRoleStart, 
  updateRoleStart, 
  deleteRoleStart,
  clearError
} from '../store/slices/rbacSlice';
import { api } from '../services/api';

const RoleManagement: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { roles, permissions, isLoading, error } = useSelector((state: RootState) => state.rbac);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  // 加载角色和权限数据
  useEffect(() => {
    dispatch(loadRolesStart());
    dispatch(loadPermissionsStart());
    
    // 调用API获取角色和权限列表
    const fetchData = async () => {
      try {
        // 这里应该调用真实的API获取角色列表
        // 暂时使用mock数据
        const mockRoles = [
          {
            id: '1',
            name: '系统管理员',
            description: '拥有系统所有权限',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          },
          {
            id: '2',
            name: '运营人员',
            description: '负责日常运营工作',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          },
          {
            id: '3',
            name: '财务人员',
            description: '负责财务相关工作',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          }
        ];
        
        const mockPermissions = [
          {
            id: '1',
            name: '创建角色',
            code: 'role.create',
            description: '允许创建新角色',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          },
          {
            id: '2',
            name: '查看角色列表',
            code: 'role.list',
            description: '允许查看角色列表',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          },
          {
            id: '3',
            name: '编辑角色',
            code: 'role.update',
            description: '允许编辑角色信息',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          },
          {
            id: '4',
            name: '删除角色',
            code: 'role.delete',
            description: '允许删除角色',
            createdAt: '2023-01-01T10:00:00Z',
            updatedAt: '2023-01-01T10:00:00Z'
          }
        ];
        
        // 模拟API延迟
        setTimeout(() => {
          // dispatch(loadRolesSuccess(mockRoles));
          // dispatch(loadPermissionsSuccess(mockPermissions));
        }, 500);
      } catch (err) {
        console.error('Failed to fetch roles:', err);
        // dispatch(loadRolesFailure('获取角色列表失败'));
      }
    };
    
    fetchData();
  }, [dispatch]);

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理新建角色
  const handleCreateRole = () => {
    setSelectedRole(null);
    setFormData({
      name: '',
      description: ''
    });
    setIsModalOpen(true);
  };

  // 处理编辑角色
  const handleEditRole = (role: any) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description || ''
    });
    setIsModalOpen(true);
  };

  // 处理删除角色
  const handleDeleteRole = (role: any) => {
    setSelectedRole(role);
    setIsDeleteModalOpen(true);
  };

  // 处理保存角色
  const handleSaveRole = () => {
    if (!formData.name.trim()) {
      alert('角色名称不能为空');
      return;
    }

    if (selectedRole) {
      // 编辑角色
      dispatch(updateRoleStart());
      // 这里应该调用真实的API更新角色
      // 暂时使用mock数据
      setTimeout(() => {
        // dispatch(updateRoleSuccess({ ...selectedRole, ...formData }));
        setIsModalOpen(false);
      }, 500);
    } else {
      // 创建角色
      dispatch(createRoleStart());
      // 这里应该调用真实的API创建角色
      // 暂时使用mock数据
      setTimeout(() => {
        // const newRole = {
        //   id: Date.now().toString(),
        //   name: formData.name,
        //   description: formData.description,
        //   createdAt: new Date().toISOString(),
        //   updatedAt: new Date().toISOString()
        // };
        // dispatch(createRoleSuccess(newRole));
        setIsModalOpen(false);
      }, 500);
    }
  };

  // 处理确认删除角色
  const handleConfirmDeleteRole = () => {
    if (selectedRole) {
      dispatch(deleteRoleStart());
      // 这里应该调用真实的API删除角色
      // 暂时使用mock数据
      setTimeout(() => {
        // dispatch(deleteRoleSuccess(selectedRole.id));
        setIsDeleteModalOpen(false);
        setSelectedRole(null);
      }, 500);
    }
  };

  // 过滤角色列表
  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">角色管理</h1>
          <p className="text-slate-500 mt-1">管理系统中的角色和权限</p>
        </div>
        <Button onClick={handleCreateRole}>
          <Plus size={18} className="mr-2" />
          新建角色
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="搜索角色名称..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search size={16} />}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={[
              { label: '全部状态', value: 'all' },
              { label: '启用', value: 'active' },
              { label: '禁用', value: 'inactive' }
            ]}
            icon={<Filter size={16} />}
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <XCircle size={18} />
          <span>{error}</span>
          <button 
            className="ml-auto text-red-500 hover:text-red-700"
            onClick={() => dispatch(clearError())}
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* Role Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">角色名称</th>
                <th className="px-6 py-3">描述</th>
                <th className="px-6 py-3">创建时间</th>
                <th className="px-6 py-3">更新时间</th>
                <th className="px-6 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    正在加载角色数据...
                  </td>
                </tr>
              ) : filteredRoles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    暂无角色数据
                  </td>
                </tr>
              ) : (
                filteredRoles.map((role) => (
                  <tr key={role.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{role.name}</td>
                    <td className="px-6 py-4 text-slate-700">{role.description || '-'}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(role.createdAt).toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(role.updatedAt).toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditRole(role)}>
                          <Edit size={14} className="mr-1" />
                          编辑
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleDeleteRole(role)}>
                          <Trash2 size={14} className="mr-1" />
                          删除
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Role Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedRole ? '编辑角色' : '新建角色'}
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveRole} isLoading={isLoading}>
              保存
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="角色名称"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="请输入角色名称"
          />
          <Input
            label="角色描述"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="请输入角色描述"
            multiline
            rows={3}
          />
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="删除角色"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
              取消
            </Button>
            <Button variant="danger" onClick={handleConfirmDeleteRole} isLoading={isLoading}>
              确认删除
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p>确定要删除角色 <strong>{selectedRole?.name}</strong> 吗？</p>
          <p className="text-sm text-red-600">删除角色后，相关的权限分配也会被删除，请谨慎操作。</p>
        </div>
      </Modal>
    </div>
  );
};

export default RoleManagement;
