
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Loader2, DollarSign, Wrench, UserPlus, AlertTriangle, CheckCircle2, Clock, Plus, X, Save } from 'lucide-react';
import { Card, Button, Badge, Drawer, Modal, Input, Select, Textarea } from '../components/UI';
import { api } from '../services/api';
import { Bill, Contract, Tenant, Ticket } from '../types';

type EventType = 'bill' | 'contract_end' | 'checkin' | 'maintenance' | 'reminder';

interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  type: EventType;
  title: string;
  desc: string;
  status: string;
  data: any;
}

const PropertyCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddEventModalOpen, setIsAddEventModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    desc: '',
    type: 'reminder' as EventType,
    status: 'pending',
    date: ''
  });

  // Fetch all relevant data to populate the calendar
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [billsRes, contractsRes, tenantsRes, ticketsRes] = await Promise.all([
          api.finance.listBills(),
          api.contracts.list(),
          api.tenants.list(),
          api.maintenance.listTickets()
        ]);

        const newEvents: CalendarEvent[] = [];

        // 1. Bills (Rent Due)
        if (billsRes.success) {
          billsRes.data.forEach((b: Bill) => {
            if (b.status !== 'paid') {
                newEvents.push({
                  id: `EVT-B-${b.id}`,
                  date: b.dueDate,
                  type: 'bill',
                  title: `${b.type === 'Rent' ? '收租' : '收款'}: ¥${b.amount}`,
                  desc: `${b.tenantName} - ${b.propertyUnit}`,
                  status: b.status === 'overdue' ? 'urgent' : 'pending',
                  data: b
                });
            }
          });
        }

        // 2. Contracts (Expiry)
        if (contractsRes.success) {
          contractsRes.data.forEach((c: Contract) => {
             if (c.status === 'active' || c.status === 'pending') {
                 newEvents.push({
                     id: `EVT-C-${c.id}`,
                     date: c.endDate,
                     type: 'contract_end',
                     title: '合同到期',
                     desc: `${c.propertyName} (${c.tenantName})`,
                     status: 'warning',
                     data: c
                 });
             }
          });
        }

        // 3. Tenants (Check-in)
        if (tenantsRes.success) {
            tenantsRes.data.forEach((t: Tenant) => {
                newEvents.push({
                    id: `EVT-T-${t.id}`,
                    date: t.entryDate,
                    type: 'checkin',
                    title: '办理入住',
                    desc: `${t.name} - ${t.propertyId}`, // Ideally map property name
                    status: 'success',
                    data: t
                });
            });
        }

        // 4. Maintenance (Tickets)
        if (ticketsRes.success) {
            ticketsRes.data.forEach((t: Ticket) => {
                if (t.status !== 'completed') {
                    newEvents.push({
                        id: `EVT-TK-${t.id}`,
                        date: t.createdAt, // Using created date as task date for simplicity
                        type: 'maintenance',
                        title: '维修工单',
                        desc: `${t.issue} - ${t.propertyUnit}`,
                        status: t.priority === 'urgent' ? 'urgent' : 'pending',
                        data: t
                    });
                }
            });
        }

        setEvents(newEvents);
      } catch (e) {
        console.error("Failed to load calendar data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calendar Logic
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => {
      const day = new Date(year, month, 1).getDay();
      return day === 0 ? 6 : day - 1; // Adjust to Monday start (0=Mon, 6=Sun)
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  
  const monthNames = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const getEventsForDay = (day: number) => {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return events.filter(e => e.date === dateStr);
  };

  const getEventColor = (type: EventType) => {
      switch(type) {
          case 'bill': return 'bg-red-100 text-red-700 border-red-200';
          case 'contract_end': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
          case 'checkin': return 'bg-green-100 text-green-700 border-green-200';
          case 'maintenance': return 'bg-blue-100 text-blue-700 border-blue-200';
          case 'reminder': return 'bg-purple-100 text-purple-700 border-purple-200';
          default: return 'bg-gray-100';
      }
  };

  const getEventIcon = (type: EventType) => {
      switch(type) {
          case 'bill': return <DollarSign size={12} />;
          case 'contract_end': return <AlertTriangle size={12} />;
          case 'checkin': return <UserPlus size={12} />;
          case 'maintenance': return <Wrench size={12} />;
          case 'reminder': return <Clock size={12} />;
      }
  };

  // Helper to format selected date for display
  const formatSelectedDate = (dateStr: string) => {
      const d = new Date(dateStr);
      return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;
  };

  const dayEvents = selectedDate ? events.filter(e => e.date === selectedDate) : [];

  // Add Event Handlers
  const handleOpenAddEventModal = () => {
      if (selectedDate) {
          setNewEvent(prev => ({
              ...prev,
              date: selectedDate
          }));
          setIsAddEventModalOpen(true);
      }
  };

  const handleNewEventChange = (field: keyof typeof newEvent, value: string) => {
      setNewEvent(prev => ({
          ...prev,
          [field]: value
      }));
  };

  const handleSaveNewEvent = () => {
      if (!newEvent.title || !newEvent.date) {
          alert('请填写完整的事件信息');
          return;
      }

      const event: CalendarEvent = {
          id: `EVT-R-${Date.now()}`,
          date: newEvent.date,
          type: newEvent.type,
          title: newEvent.title,
          desc: newEvent.desc,
          status: newEvent.status,
          data: {}
      };

      setEvents(prev => [...prev, event]);
      setIsAddEventModalOpen(false);
      setNewEvent({
          title: '',
          desc: '',
          type: 'reminder',
          status: 'pending',
          date: ''
      });
  };

  if (isLoading) {
      return (
          <div className="h-96 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p>正在同步房务数据...</p>
          </div>
      );
  }

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <CalIcon className="text-blue-600" />
房务日历
            </h1>
            <p className="text-sm text-slate-500 mt-1">直观查看收租、到期、维修等关键节点</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"><ChevronLeft size={20}/></button>
            <span className="text-lg font-bold text-slate-900 w-32 text-center">{year}年 {monthNames[month]}</span>
            <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"><ChevronRight size={20}/></button>
            <div className="w-px h-6 bg-slate-200 mx-2"></div>
            <button onClick={goToToday} className="px-3 py-1.5 text-sm font-medium bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">今天</button>
            <Button onClick={handleOpenAddEventModal} className="ml-2 h-10">
                <Plus size={16} className="mr-1" />
                添加日程
            </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card className="flex-1 flex flex-col overflow-hidden shadow-sm border-0">
          {/* Week Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
              {['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map(day => (
                  <div key={day} className="py-3 text-center text-sm font-semibold text-slate-500">
                      {day}
                  </div>
              ))}
          </div>
          
          {/* Days Grid */}
          <div className="grid grid-cols-7 flex-1 auto-rows-fr bg-slate-200 gap-px border-b border-slate-200">
              {/* Empty cells for previous month */}
              {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`prev-${i}`} className="bg-white/50 p-2 min-h-[100px]"></div>
              ))}

              {/* Current month days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const todayStr = new Date().toISOString().split('T')[0];
                  const isToday = dateStr === todayStr;
                  const dayEvts = getEventsForDay(day);

                  return (
                      <div 
                        key={day} 
                        onClick={() => setSelectedDate(dateStr)}
                        className={`bg-white p-2 min-h-[100px] cursor-pointer hover:bg-blue-50/50 transition-colors relative group flex flex-col gap-1 ${selectedDate === dateStr ? 'ring-2 ring-inset ring-blue-500 z-10' : ''}`}
                      >
                          <div className="flex justify-between items-start">
                              <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-slate-700'}`}>
                                  {day}
                              </span>
                              {dayEvts.length > 0 && (
                                  <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 rounded-full">{dayEvts.length}项</span>
                              )}
                          </div>
                          
                          {/* Event Dots / Bars */}
                          <div className="flex-1 flex flex-col gap-1 mt-1 overflow-hidden">
                              {dayEvts.slice(0, 3).map((evt, idx) => (
                                  <div 
                                    key={idx} 
                                    className={`text-[10px] px-1.5 py-0.5 rounded truncate flex items-center gap-1 border ${getEventColor(evt.type)}`}
                                  >
                                      {getEventIcon(evt.type)}
                                      <span className="truncate">{evt.desc}</span>
                                  </div>
                              ))}
                              {dayEvts.length > 3 && (
                                  <div className="text-[10px] text-slate-400 pl-1">+ {dayEvts.length - 3} 更多</div>
                              )}
                          </div>
                      </div>
                  );
              })}
              
              {/* Fill remaining cells */}
              {Array.from({ length: (42 - (daysInMonth + firstDay)) % 7 }).map((_, i) => (
                  <div key={`next-${i}`} className="bg-white/50 p-2 min-h-[100px]"></div>
              ))}
          </div>
      </Card>

      {/* Detail Drawer */}
      <Drawer
        isOpen={!!selectedDate}
        onClose={() => setSelectedDate(null)}
        title={selectedDate ? formatSelectedDate(selectedDate) : '日程详情'}
      >
          <div className="space-y-6">
              {dayEvents.length > 0 ? (
                  <div className="space-y-4">
                      {dayEvents.map(evt => (
                          <div key={evt.id} className={`p-4 rounded-xl border flex gap-4 items-start ${getEventColor(evt.type).replace('text-', 'bg-opacity-10 ')}`}>
                              <div className={`p-2 rounded-full shrink-0 bg-white`}>
                                  {getEventIcon(evt.type)}
                              </div>
                              <div className="flex-1">
                                  <div className="flex justify-between items-start">
                                      <h4 className="font-bold text-slate-900">{evt.title}</h4>
                                      <Badge color={evt.status === 'urgent' ? 'red' : evt.status === 'success' ? 'green' : 'yellow'}>
                                          {evt.status === 'urgent' ? '紧急' : evt.status === 'success' ? '完成' : '待办'}
                                      </Badge>
                                  </div>
                                  <p className="text-sm text-slate-600 mt-1">{evt.desc}</p>
                                  
                                  {/* Context Actions */}
                                  <div className="mt-3 flex gap-2">
                                      {evt.type === 'bill' && (
                                          <Button size="sm" className="h-8 text-xs w-full">去收款</Button>
                                      )}
                                      {evt.type === 'contract_end' && (
                                          <Button size="sm" variant="outline" className="h-8 text-xs w-full">处理续签</Button>
                                      )}
                                      {evt.type === 'maintenance' && (
                                          <Button size="sm" className="h-8 text-xs w-full">查看工单</Button>
                                      )}
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <CheckCircle2 size={48} className="mb-2 opacity-20" />
                      <p>今日无特殊待办事项</p>
                      <Button variant="outline" size="sm" className="mt-4" onClick={handleOpenAddEventModal}>
                          <Clock size={14} className="mr-1"/>
添加提醒
                      </Button>
                  </div>
              )}
          </div>
      </Drawer>

      {/* Add Event Modal */}
      <Modal
        isOpen={isAddEventModalOpen}
        onClose={() => setIsAddEventModalOpen(false)}
        title="添加新日程"
        footer={
            <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setIsAddEventModalOpen(false)}>取消</Button>
                <Button onClick={handleSaveNewEvent}>
                    <Save size={16} className="mr-1" />
                    保存
                </Button>
            </div>
        }
      >
          <div className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">事件标题</label>
                  <Input
                      value={newEvent.title}
                      onChange={(e) => handleNewEventChange('title', e.target.value)}
                      placeholder="请输入事件标题"
                      autoFocus
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">事件描述</label>
                  <Textarea
                      value={newEvent.desc}
                      onChange={(e) => handleNewEventChange('desc', e.target.value)}
                      placeholder="请输入事件描述"
                      rows={3}
                  />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">事件类型</label>
                      <Select
                          value={newEvent.type}
                          onChange={(e) => handleNewEventChange('type', e.target.value as EventType)}
                          options={[
                              { label: '收租提醒', value: 'bill' },
                              { label: '合同到期', value: 'contract_end' },
                              { label: '租客入住', value: 'checkin' },
                              { label: '维修提醒', value: 'maintenance' },
                              { label: '自定义提醒', value: 'reminder' }
                          ]}
                      />
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">事件状态</label>
                      <Select
                          value={newEvent.status}
                          onChange={(e) => handleNewEventChange('status', e.target.value)}
                          options={[
                              { label: '待处理', value: 'pending' },
                              { label: '进行中', value: 'in_progress' },
                              { label: '已完成', value: 'success' },
                              { label: '紧急', value: 'urgent' }
                          ]}
                      />
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">日期</label>
                  <Input
                      type="date"
                      value={newEvent.date}
                      onChange={(e) => handleNewEventChange('date', e.target.value)}
                      disabled
                  />
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default PropertyCalendar;
