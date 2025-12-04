
import React, { useState, useEffect } from 'react';
import { Clock, MapPin, CheckCircle, AlertCircle, Wrench, Brush, Loader2 } from 'lucide-react';
import { Card, Badge, Button } from '../../components/UI';
import { useLocation } from 'react-router-dom';
import { api } from '../../services/api';

const MobileTasks: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [userRole, setUserRole] = useState<'maintenance' | 'cleaning' | 'operation'>('operation');
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
      // Read role from navigation state if available
      const state = location.state as { role?: string };
      if (state?.role) {
          setUserRole(state.role as any);
      }
  }, [location]);

  useEffect(() => {
      // Fetch tasks from API
      const fetchTasks = async () => {
          setIsLoading(true);
          try {
              const response = await api.maintenance.listTickets();
              if (response.success) {
                  // Transform API tickets to task format
                  const transformedTasks = response.data.map((ticket: any) => ({
                      id: ticket.id,
                      type: ticket.type === 'repair' ? 'repair' : 'clean',
                      title: ticket.issue,
                      addr: ticket.propertyUnit,
                      priority: ticket.priority,
                      time: new Date(ticket.createdAt).toLocaleDateString(),
                      status: ticket.status === 'completed' ? 'completed' : 'pending'
                  }));
                  setTasks(transformedTasks);
              }
          } catch (error) {
              console.error('Failed to fetch tasks:', error);
          } finally {
              setIsLoading(false);
          }
      };

      fetchTasks();
  }, []);

  const filteredTasks = tasks.filter(t => {
      const statusMatch = t.status === activeTab;
      return statusMatch;
  });

  const handleStartTask = async (taskId: string) => {
      try {
          // In a real implementation, this would call an API to update task status
          // For now, we'll just update the local state
          setTasks(prevTasks => 
              prevTasks.map(task => 
                  task.id === taskId ? { ...task, status: 'completed' } : task
              )
          );
          alert('任务已完成');
      } catch (error) {
          console.error('Failed to start task:', error);
          alert('任务处理失败');
      }
  };

  if (isLoading) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="animate-spin" size={32} />
              <span className="text-xs">加载任务列表中...</span>
          </div>
      );
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-bold text-slate-900">任务中心</h1>
          <div className="flex gap-2 text-xs bg-slate-100 p-1 rounded-lg">
              <button onClick={() => setUserRole('maintenance')} className={`px-2 py-1 rounded ${userRole === 'maintenance' ? 'bg-white shadow' : 'text-slate-500'}`}>维修</button>
              <button onClick={() => setUserRole('cleaning')} className={`px-2 py-1 rounded ${userRole === 'cleaning' ? 'bg-white shadow' : 'text-slate-500'}`}>保洁</button>
              <button onClick={() => setUserRole('operation')} className={`px-2 py-1 rounded ${userRole === 'operation' ? 'bg-white shadow' : 'text-slate-500'}`}>全部</button>
          </div>
      </div>
      
      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'pending' ? 'bg-blue-600 text-white shadow' : 'text-slate-500'}`}
        >
          待处理
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'completed' ? 'bg-blue-600 text-white shadow' : 'text-slate-500'}`}
        >
          已完成
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks
            .filter(t => {
                if (userRole === 'maintenance') return t.type === 'repair';
                if (userRole === 'cleaning') return t.type === 'clean';
                return true; // Operation sees all
            })
            .map(task => (
          <Card key={task.id} className="p-4 active:scale-[0.98] transition-transform">
            <div className="flex justify-between items-start mb-2">
              <div className="flex gap-2 items-center">
                {task.type === 'repair' ? <Wrench size={16} className="text-blue-500"/> : <Brush size={16} className="text-green-500"/>}
                <h3 className="font-bold text-slate-800">{task.title}</h3>
                {task.priority === 'urgent' && <AlertCircle size={16} className="text-red-500" />}
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock size={12} /> {task.time}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
              <MapPin size={14} className="text-slate-400" />
              {task.addr}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-50">
               <Badge color={task.type === 'repair' ? 'blue' : 'green'}>
                 {task.type === 'repair' ? '维修' : '保洁'}
               </Badge>
               
               {task.status === 'pending' ? (
                 <Button size="sm" onClick={(e) => {
                   e.stopPropagation();
                   handleStartTask(task.id);
                 }}>
                   接单处理
                 </Button>
               ) : (
                 <span className="text-green-600 text-sm flex items-center gap-1">
                   <CheckCircle size={14} /> 已完工
                 </span>
               )}
            </div>
          </Card>
        ))}
        {filteredTasks.filter(t => userRole === 'maintenance' ? t.type === 'repair' : userRole === 'cleaning' ? t.type === 'clean' : true).length === 0 && (
            <div className="text-center py-10 text-slate-400">
                <p>暂无{activeTab === 'pending' ? '待处理' : '已完成'}任务</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default MobileTasks;
