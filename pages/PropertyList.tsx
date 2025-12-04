

import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Search, MoreVertical, MapPin, X, UserPlus, Upload, FileSpreadsheet, Send, Smartphone, CheckCircle2, LayoutGrid, List, AlertTriangle, Wrench, User, CalendarClock, RefreshCw, Download, SlidersHorizontal, Compass } from 'lucide-react';
import { Button, Input, Badge, Card, Modal, Select } from '../components/UI';
import { api } from '../services/api';
import { mockContracts, mockTenants } from '../services/mockData'; // TODO: Replace with real API data
import { PropertyStatus, Property } from '../types';

const PropertyList: React.FC = () => {
  const navigate = useNavigate();
  
  // --- Data State (Async) ---
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View Mode
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
      priceMin: '',
      priceMax: '',
      type: '',
      orientation: ''
  });
  
  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [signingProperty, setSigningProperty] = useState<Property | null>(null);
  const [signForm, setSignForm] = useState({
      tenantName: '',
      tenantPhone: '',
      startDate: new Date().toISOString().split('T')[0],
      duration: '12',
      rentAmount: ''
  });
  const [signStep, setSignStep] = useState<'form' | 'sending' | 'success'>('form');

  // --- 1. Load Data on Mount ---
  const fetchProperties = async () => {
    setIsLoading(true);
    try {
      const res = await api.properties.list();
      if (res.success) {
        setProperties(res.data);
      } else {
        setError(res.message || '加载失败');
      }
    } catch (err) {
      setError('网络连接异常');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // --- Helper Logic ---
  const isExpiringSoon = (propertyId: string) => {
      // Mock check logic
      if (propertyId === 'CY-001') return true; 
      return false;
  };

  const getRoomVisuals = (prop: Property) => {
      const isExpiring = prop.status === 'occupied' && isExpiringSoon(prop.id);
      if (prop.status === 'maintenance') return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', label: '维修中', indicator: 'bg-red-500', icon: <Wrench size={14} /> };
      if (isExpiring) return { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', label: '即将到期', indicator: 'bg-yellow-500', icon: <CalendarClock size={14} /> };
      if (prop.status === 'occupied') return { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', label: '已入住', indicator: 'bg-emerald-500', icon: <User size={14} /> };
      return { bg: 'bg-white', border: 'border-slate-200 hover:border-blue-400', text: 'text-slate-700', label: '待出租', indicator: 'bg-white border border-slate-300', icon: <CheckCircle2 size={14} className="text-slate-300" /> };
  };

  const getFloor = (unit: string) => {
      const match = unit.match(/(\d+)$/);
      if (match) {
          const num = match[1];
          if (num.length >= 3) return parseInt(num.substring(0, num.length - 2));
      }
      return 1;
  };

  const propertiesByFloor = useMemo(() => {
      const groups: Record<number, Property[]> = {};
      properties.forEach(p => {
          // 1. Basic Status Filter
          const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
          // 2. Search Filter
          const matchesSearch = p.community.toLowerCase().includes(search.toLowerCase()) || p.unitNumber.includes(search);
          
          // 3. Advanced Filters
          const price = p.price;
          const min = advancedFilters.priceMin ? parseInt(advancedFilters.priceMin) : 0;
          const max = advancedFilters.priceMax ? parseInt(advancedFilters.priceMax) : Infinity;
          const matchesPrice = price >= min && price <= max;
          const matchesType = advancedFilters.type ? p.type.includes(advancedFilters.type) : true;
          // Mock orientation filter logic (since mock data might lack this field, we loosely match or skip)
          // In real app, ensure property type has orientation field
          const matchesOrientation = true; 

          if (matchesStatus && matchesSearch && matchesPrice && matchesType && matchesOrientation) {
            const floor = getFloor(p.unitNumber);
            if (!groups[floor]) groups[floor] = [];
            groups[floor].push(p);
          }
      });
      return groups;
  }, [properties, filterStatus, search, advancedFilters]);

  const sortedFloors = Object.keys(propertiesByFloor).map(Number).sort((a, b) => a - b);

  // --- Handlers ---
  const handleExport = () => {
      // Convert data to CSV
      const headers = ['房源ID', '小区', '房号', '户型', '面积', '租金', '状态'];
      const rows = properties.map(p => [
          p.id, 
          p.community, 
          p.unitNumber, 
          p.type,
          p.area, 
          p.price, 
          p.status === 'vacant' ? '待出租' : p.status === 'occupied' ? '已出租' : '维修中'
      ]);
      
      const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
          + headers.join(",") + "\n" 
          + rows.map(e => e.join(",")).join("\n");
          
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `房源列表_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleFileUpload = async () => {
      setIsUploading(true);
      // Use API for import
      try {
        const res = await api.properties.import({} as File);
        if (res.success) {
            alert(`成功导入 ${res.data.imported} 条房源数据！`);
            setIsImportModalOpen(false);
            fetchProperties(); // Reload data
        }
      } catch (e) {
        alert("导入失败");
      } finally {
        setIsUploading(false);
      }
  };

  const openSignModal = (prop: Property) => {
      setSigningProperty(prop);
      setSignForm({ ...signForm, rentAmount: prop.price.toString() });
      setSignStep('form');
      setIsSignModalOpen(true);
  };

  const handleSendContract = () => {
      if (!signForm.tenantName || !signForm.tenantPhone) return alert("请填写完整的租客信息");
      setSignStep('sending');
      setTimeout(() => {
          setSignStep('success');
          if (signingProperty) {
              // Optimistic update
              setProperties(prev => prev.map(p => p.id === signingProperty.id ? { ...p, status: 'occupied' } : p));
          }
      }, 2000);
  };

  return (
    <div className="space-y-4 sm:space-y-6 relative mobile-optimized">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
            房源管理 
            {isLoading && <RefreshCw size={16} className="animate-spin text-slate-400" />}
        </h1>
        <div className="flex gap-2 mobile-button-group">
            <Button variant="outline" onClick={handleExport} size="sm" className="hidden xs:flex">
                <Download size={16} className="mr-1 sm:mr-2" /> <span className="hidden sm:inline">导出数据</span>
            </Button>
            <Button variant="outline" onClick={() => setIsImportModalOpen(true)} size="sm" className="hidden xs:flex">
                <FileSpreadsheet size={16} className="mr-1 sm:mr-2" /> <span className="hidden sm:inline">批量导入</span>
            </Button>
            <Button onClick={() => navigate('/properties/new')} size="sm" className="whitespace-nowrap">
                + <span className="hidden xs:inline">录入房源</span>
            </Button>
        </div>
      </div>

      <Card className="sticky top-0 z-20 shadow-sm border-t-4 border-t-blue-600 overflow-visible mobile-card">
        <div className="p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-between">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar w-full sm:w-auto">
            {[
                { id: 'all', label: '全部' },
                { id: 'vacant', label: '待出租' },
                { id: 'occupied', label: '已入住' },
                { id: 'maintenance', label: '维修中' },
            ].map(tab => (
                <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${filterStatus === tab.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                {tab.label}
                </button>
            ))}
            </div>
            
            <div className="flex gap-2 sm:gap-4 w-full sm:w-auto items-center">
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${showFilters ? 'bg-blue-50 text-blue-600' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
                >
                    <SlidersHorizontal size={14} className="sm:size-4" /> <span className="hidden xs:inline">筛选</span>
                </button>
                
                <div className="relative flex-1 sm:w-48">
                    <Search className="absolute left-2 sm:left-3 top-2 sm:top-2.5 text-slate-400 sm:size-4" size={16} />
                    <Input placeholder="搜房号/小区..." className="pl-8 sm:pl-10 text-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>

                <div className="flex bg-slate-100 p-0.5 sm:p-1 rounded-lg">
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 sm:p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={14} className="sm:size-4" /></button>
                    <button onClick={() => setViewMode('list')} className={`p-1.5 sm:p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}><List size={14} className="sm:size-4" /></button>
                </div>
            </div>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
            <div className="px-4 pb-4 pt-0 border-t border-slate-100 bg-slate-50/50 animate-in slide-in-from-top-2">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500 shrink-0">租金范围:</span>
                        <input 
                            type="number" 
                            placeholder="最低" 
                            className="w-20 rounded border-slate-300 text-sm py-1 px-2"
                            value={advancedFilters.priceMin}
                            onChange={(e) => setAdvancedFilters({...advancedFilters, priceMin: e.target.value})}
                        />
                        <span className="text-slate-400">-</span>
                        <input 
                            type="number" 
                            placeholder="最高" 
                            className="w-20 rounded border-slate-300 text-sm py-1 px-2"
                            value={advancedFilters.priceMax}
                            onChange={(e) => setAdvancedFilters({...advancedFilters, priceMax: e.target.value})}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500 shrink-0">户型:</span>
                        <select 
                            className="rounded border-slate-300 text-sm py-1 px-2 w-32"
                            value={advancedFilters.type}
                            onChange={(e) => setAdvancedFilters({...advancedFilters, type: e.target.value})}
                        >
                            <option value="">全部户型</option>
                            <option value="一室">一室</option>
                            <option value="两室">两室</option>
                            <option value="三室">三室</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500 shrink-0">朝向:</span>
                        <select 
                            className="rounded border-slate-300 text-sm py-1 px-2 w-32"
                            value={advancedFilters.orientation}
                            onChange={(e) => setAdvancedFilters({...advancedFilters, orientation: e.target.value})}
                        >
                            <option value="">不限</option>
                            <option value="south">朝南 (采光好)</option>
                            <option value="north">朝北</option>
                            <option value="east">朝东</option>
                            <option value="west">朝西</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setAdvancedFilters({priceMin: '', priceMax: '', type: '', orientation: ''})}>重置</Button>
                    </div>
                </div>
            </div>
        )}
      </Card>

      {/* --- Loading Skeleton --- */}
      {isLoading && properties.length === 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              {[1,2,3,4,5,6,7,8].map(i => (
                  <div key={i} className="h-28 md:h-36 bg-slate-100 rounded-lg md:rounded-xl animate-pulse mobile-card"></div>
              ))}
          </div>
      )}

      {/* --- Error State --- */}
      {!isLoading && error && (
          <div className="p-8 text-center text-red-500 bg-red-50 rounded-xl border border-red-100">
              <AlertTriangle size={32} className="mx-auto mb-2" />
              <p>{error}</p>
              <Button size="sm" variant="outline" className="mt-4" onClick={fetchProperties}>重试</Button>
          </div>
      )}

      {/* --- Content Grid --- */}
      {!isLoading && !error && viewMode === 'grid' && (
          <div className="space-y-8 pb-20 animate-in fade-in duration-300">
              {sortedFloors.length > 0 ? sortedFloors.map(floor => (
                  <div key={floor}>
                      <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-4">
                          <h3 className="text-base md:text-lg font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">{floor} 楼</h3>
                          <div className="h-px bg-slate-200 flex-1"></div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
                          {propertiesByFloor[floor].map(prop => {
                              const visuals = getRoomVisuals(prop);
                              const tenant = null; // TODO: Replace with real API data
                              return (
                                  <div 
                                      key={prop.id} 
                                      className={`relative rounded-lg md:rounded-xl border-2 transition-all cursor-pointer hover:shadow-lg flex flex-col justify-between h-28 md:h-36 overflow-hidden mobile-card ${visuals.bg} ${visuals.border}`}
                                      onClick={() => navigate('/tenants', { state: { action: 'add', propertyId: prop.id } })}
                                  >
                                      <div className="p-2 md:p-3">
                                          <div className="flex justify-between items-start">
                                              <span className={`text-lg md:text-xl font-bold font-mono tracking-tight ${visuals.text}`}>{prop.unitNumber.split('-').pop()}</span>
                                              <div className={`w-3 h-3 rounded-full ${visuals.indicator}`}></div>
                                          </div>
                                          <p className="text-xs text-slate-500 mt-1 truncate mobile-truncate">{prop.community}</p>
                                      </div>
                                      <div className="px-2 md:px-3 pb-2 md:pb-3">
                                          {prop.status === 'vacant' ? (
                                              <div>
                                                  <p className="font-bold text-slate-900">¥{prop.price}</p>
                                                  <p className="text-[10px] text-slate-500">{prop.type} | {prop.area}</p>
                                              </div>
                                          ) : prop.status === 'occupied' ? (
                                              <div>
                                                  <div className="flex items-center gap-1 text-sm font-medium text-slate-900"><User size={12} /> {tenant?.name || '未知'}</div>
                                                  <p className="text-[10px] text-slate-500 mt-0.5">2024-12-31 到期</p>
                                              </div>
                                          ) : (
                                              <div className="flex items-center gap-1 text-xs font-medium text-red-600"><AlertTriangle size={12} /> 需维修</div>
                                          )}
                                      </div>
                                      <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                                          {prop.status === 'vacant' ? (
                                              <>
                                                  <Button size="sm" className="w-full text-xs h-8 bg-blue-600 border-none text-white">办理入住</Button>
                                                  <Button size="sm" className="w-full text-xs h-8 bg-purple-600 border-none text-white" onClick={(e) => { e.stopPropagation(); openSignModal(prop); }}>发起签约</Button>
                                              </>
                                          ) : (
                                              <Button size="sm" variant="secondary" className="w-full text-xs h-8">查看详情</Button>
                                          )}
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              )) : (
                  <div className="text-center py-20 text-slate-400">
                      <p>没有找到符合条件的房源</p>
                      <Button variant="ghost" onClick={() => {setFilterStatus('all'); setAdvancedFilters({priceMin: '', priceMax: '', type: '', orientation: ''});}}>清除筛选</Button>
                  </div>
              )}
          </div>
      )}

      {/* --- Modals --- */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="房源批量导入" footer={null}>
         <div className="space-y-4 py-8 text-center">
             <Button onClick={handleFileUpload} isLoading={isUploading}>模拟上传 Excel</Button>
         </div>
      </Modal>
      
      <Modal isOpen={isSignModalOpen} onClose={() => setIsSignModalOpen(false)} title="发起在线签约" footer={null}>
         <div className="py-8 text-center">
             {signStep === 'form' && <Button onClick={handleSendContract} className="bg-purple-600">发送签约短信</Button>}
             {signStep === 'sending' && <p>发送中...</p>}
             {signStep === 'success' && <p className="text-green-600">签约邀请已发送！</p>}
         </div>
      </Modal>
    </div>
  );
};

export default PropertyList;