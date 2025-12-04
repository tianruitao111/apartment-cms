import React, { useState, useEffect } from 'react';
import { Wrench, Clock, CheckCircle, Star, Users, Plus, Loader2 } from 'lucide-react';
import { Card, Badge, Button, Input, Select, Modal } from '../components/UI';
import { Ticket, MaintenanceStaff, Property } from '../types';
import { api } from '../services/api';

const Maintenance: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tickets' | 'staff'>('tickets');
  const [isLoading, setIsLoading] = useState(true);
  
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [staffList, setStaffList] = useState<MaintenanceStaff[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  
  const [dispatchTicket, setDispatchTicket] = useState<Ticket | null>(null);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);

  // New Ticket State
  const [newTicket, setNewTicket] = useState({
      propertyId: '',
      issue: '',
      priority: 'normal',
      description: ''
  });

  // New Staff State
  const [newStaff, setNewStaff] = useState({ name: '', phone: '', type: 'internal', skill: '水电维修' });

  useEffect(() => {
      const fetchData = async () => {
          setIsLoading(true);
          try {
              const [tRes, sRes, pRes] = await Promise.all([
                  api.maintenance.listTickets(),
                  api.maintenance.listStaff(),
                  api.properties.list()
              ]);
              if (tRes.success) setTickets(tRes.data);
              if (sRes.success) setStaffList(sRes.data);
              if (pRes.success) setProperties(pRes.data);
          } catch (error) {
              console.error("Failed to load maintenance data");
          } finally {
              setIsLoading(false);
          }
      };
      fetchData();
  }, []);

  const getStatusLabel = (status: string) => {
    const map: Record<string, {label: string, color: string}> = {
      'pending': { label: '待处理', color: 'yellow' },
      'assigned': { label: '处理中', color: 'blue' },
      'completed': { label: '已完成', color: 'green' }
    };
    return map[status] || { label: status, color: 'gray' };
  };

  const handleCreateTicket = async () => {
      const property = properties.find(p => p.id === newTicket.propertyId);
      const ticketData: Partial<Ticket> = {
          propertyUnit: property ? `${property.community} ${property.unitNumber}` : '未指定房源',
          issue: newTicket.issue,
          priority: newTicket.priority as any,
          status: 'pending',
          createdAt: new Date().toISOString().split('T')[0]
      };
      
      try {
          const res = await api.maintenance.createTicket(ticketData);
          if (res.success) {
              setTickets([res.data, ...tickets]);
              setIsCreateTicketOpen(false);
              setNewTicket({ propertyId: '', issue: '', priority: 'normal', description: '' });
              alert("报修已提交");
          }
      } catch (e) {
          alert("提交失败");
      }
  };

  if (isLoading) {
      return (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p>正在同步运维数据...</p>
          </div>
      );
  }

  return (
    <div className="space-y-4 sm:space-y-6 mobile-optimized">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">运维维修</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">管理租客报修工单与维修人员调度</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="bg-slate-100 p-1 rounded-lg flex h-fit w-full sm:w-auto">
                <button
                    onClick={() => setActiveTab('tickets')}
                    className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all flex-1 ${activeTab === 'tickets' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
                >
                    工单列表
                </button>
                <button
                    onClick={() => setActiveTab('staff')}
                    className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all flex-1 ${activeTab === 'staff' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
                >
                    维修人员
                </button>
            </div>
            {activeTab === 'tickets' && (
                <Button onClick={() => setIsCreateTicketOpen(true)} className="w-full sm:w-auto">
                    <Plus size={16} className="mr-1 sm:mr-2" /> 新增报修
                </Button>
            )}
        </div>
      </div>

      {activeTab === 'tickets' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6 animate-in fade-in">
          {tickets.map(ticket => {
            const status = getStatusLabel(ticket.status);
            return (
              <Card key={ticket.id} className="p-4 sm:p-6 relative overflow-hidden group hover:shadow-md transition-all">
                 {ticket.priority === 'urgent' && (
                   <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1 rounded-bl-lg font-bold shadow-sm z-10">
                     紧急
                   </div>
                 )}
                 <div className="flex items-start gap-3 sm:gap-4">
                   <div className={`p-2 sm:p-3 rounded-xl ${ticket.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                     <Wrench size={20} />
                   </div>
                   <div className="flex-1">
                     <div className="flex justify-between items-start pr-6 sm:pr-8">
                        <h3 className="text-sm sm:text-lg font-semibold text-slate-900">{ticket.issue}</h3>
                     </div>
                     <p className="text-slate-600 mt-1 font-medium text-xs sm:text-sm">{ticket.propertyUnit}</p>
                     <div className="flex items-center gap-2 sm:gap-4 mt-3 sm:mt-4 text-xs text-slate-500 bg-slate-50 p-2 rounded-lg inline-flex">
                       <span className="flex items-center gap-1">
                         <Clock size={12} /> 报修: {ticket.createdAt}
                       </span>
                       <span className="w-px h-3 bg-slate-300"></span>
                       <span>单号: {ticket.id}</span>
                     </div>
                   </div>
                 </div>
  
                 <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 flex justify-between items-center">
                   <Badge color={status.color as any}>
                     {status.label}
                   </Badge>
                   <div className="flex gap-1 sm:gap-2">
                     {ticket.status !== 'completed' && (
                       <>
                         <Button size="sm" variant="outline">详情</Button>
                         <Button size="sm" variant="primary" onClick={() => setDispatchTicket(ticket)}>派单</Button>
                       </>
                     )}
                   </div>
                 </div>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="space-y-4 sm:space-y-6 animate-in fade-in">
            <div className="flex justify-end">
                <Button onClick={() => setIsAddStaffOpen(true)} size="sm" className="w-full sm:w-auto">
                    <Plus size={16} className="mr-1 sm:mr-2" /> 新增维修人员
                </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {staffList.map(staff => (
                    <Card key={staff.id} className="p-4 sm:p-6 flex flex-col gap-3 sm:gap-4">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                                    <Users size={16} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{staff.name}</h3>
                                    <div className="flex gap-1 sm:gap-2 mt-1">
                                        <Badge color={staff.type === 'internal' ? 'blue' : 'gray'}>
                                            {staff.type === 'internal' ? '内部员工' : '外部合作'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 bg-yellow-50 text-yellow-700 px-2 py-1 rounded-lg text-xs sm:text-sm font-bold">
                                <Star size={12} fill="currentColor" />
                                {staff.rating}
                            </div>
                        </div>

                        <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm text-slate-600">
                            <div className="flex justify-between">
                                <span>电话:</span>
                                <span className="font-mono">{staff.phone}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>擅长:</span>
                                <span>{staff.skills.join(', ')}</span>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
      )}

      {/* Dispatch Modal */}
      <Modal
        isOpen={!!dispatchTicket}
        onClose={() => setDispatchTicket(null)}
        title="工单指派"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setDispatchTicket(null)}>取消</Button>
                <Button onClick={() => { 
                    setDispatchTicket(null); 
                    setTickets(tickets.map(t => t.id === dispatchTicket?.id ? {...t, status: 'assigned'} : t));
                    alert('派单成功！状态已更新。'); 
                }}>确认派单</Button>
            </div>
        }
      >
        {dispatchTicket && (
            <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-lg text-sm mb-4">
                    <p className="font-bold text-slate-800">{dispatchTicket.issue}</p>
                    <p className="text-slate-500">{dispatchTicket.propertyUnit}</p>
                </div>

                <Select 
                    label="选择维修人员"
                    required
                    options={staffList.map(s => ({ 
                        label: `${s.name} (${s.type === 'internal' ? '内部' : '外部'} - ${s.skills.join('/')}) 评分${s.rating}`, 
                        value: s.id 
                    }))}
                />
            </div>
        )}
      </Modal>

      {/* Add Ticket Modal */}
      <Modal
         isOpen={isCreateTicketOpen}
         onClose={() => setIsCreateTicketOpen(false)}
         title="新增报修"
         footer={
             <div className="flex justify-end gap-2">
                 <Button variant="secondary" onClick={() => setIsCreateTicketOpen(false)}>取消</Button>
                 <Button onClick={handleCreateTicket}>提交</Button>
             </div>
         }
      >
          <div className="space-y-4">
              <Select 
                  label="关联房源/租客"
                  value={newTicket.propertyId}
                  onChange={e => setNewTicket({...newTicket, propertyId: e.target.value})}
                  options={properties.filter(p => p.status === 'occupied').map(p => ({ label: `${p.community} ${p.unitNumber}`, value: p.id }))}
              />
              <Input 
                label="报修事项" 
                placeholder="例如：空调不制冷" 
                value={newTicket.issue}
                onChange={e => setNewTicket({...newTicket, issue: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                  <Select 
                    label="紧急程度" 
                    value={newTicket.priority}
                    onChange={e => setNewTicket({...newTicket, priority: e.target.value})}
                    options={[{label: '一般', value: 'normal'}, {label: '紧急', value: 'urgent'}]} 
                  />
                  <Input label="报修时间" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default Maintenance;