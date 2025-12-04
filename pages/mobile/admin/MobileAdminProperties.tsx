
import React, { useState } from 'react';
import { Search, Filter, Plus, Edit, ExternalLink } from 'lucide-react';
import { Card, Badge, Button } from '../../../components/UI';
import { mockProperties } from '../../../services/mockData';
import { useNavigate } from 'react-router-dom';

const MobileAdminProperties: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('全部');

  // Filter properties based on search term and active tab
  const filteredProperties = mockProperties.filter(p => {
    const matchesSearch = p.community.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.unitNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesTab = true;
    if (activeTab === '空置') matchesTab = p.status === 'vacant';
    if (activeTab === '即将到期') matchesTab = p.status === 'occupied' && Math.random() > 0.7; // Mock condition
    if (activeTab === '欠费') matchesTab = p.status === 'occupied' && Math.random() > 0.8; // Mock condition
    
    return matchesSearch && matchesTab;
  });

  const handleEdit = (propertyId: string) => {
    // Navigate to edit property page
    navigate(`/properties/${propertyId}`);
  };

  const handleRent = (propertyId: string) => {
    // Navigate to rent property page
    navigate(`/contract/new?property=${propertyId}`);
  };

  const handleAddProperty = () => {
    // Navigate to add property page
    navigate('/properties/new');
  };

  return (
    <div className="space-y-4 p-4">
        <div className="flex gap-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input 
                    type="text" 
                    placeholder="搜索房号/小区" 
                    className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <button className="bg-white p-2 rounded-lg border border-slate-200 text-slate-500">
                <Filter size={20} />
            </button>
            <button 
                className="bg-slate-900 text-white p-2 rounded-lg" 
                onClick={handleAddProperty}
            >
                <Plus size={20} />
            </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {['全部', '空置', '即将到期', '欠费'].map((tab) => (
                <button 
                    key={tab} 
                    className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${activeTab === tab ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
                    onClick={() => setActiveTab(tab)}
                >
                    {tab}
                </button>
            ))}
        </div>

        <div className="space-y-3">
            {filteredProperties.map(p => (
                <Card key={p.id} className="p-3 flex gap-3">
                    <img src={p.images[0]} className="w-24 h-20 object-cover rounded-lg bg-slate-100" />
                    <div className="flex-1 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start">
                                <h4 className="font-bold text-slate-900 text-sm">{p.community} {p.unitNumber}</h4>
                                <Badge color={p.status === 'vacant' ? 'green' : 'gray'} className="text-[10px] px-1.5 py-0.5">
                                    {p.status === 'vacant' ? '空置' : '已租'}
                                </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{p.type} · {p.area}</p>
                        </div>
                        <div className="flex justify-between items-end">
                            <p className="text-blue-600 font-bold text-sm">¥{p.price}/月</p>
                            <div className="flex gap-2">
                                <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="text-xs h-8"
                                    onClick={() => handleEdit(p.id)}
                                >
                                    <Edit size={14} className="mr-1" />
                                    编辑
                                </Button>
                                {p.status === 'vacant' && (
                                    <Button 
                                        size="sm" 
                                        className="text-xs h-8 bg-blue-600 hover:bg-blue-700"
                                        onClick={() => handleRent(p.id)}
                                    >
                                        <ExternalLink size={14} className="mr-1" />
                                        招租
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>
            ))}

            {/* Empty State */}
            {filteredProperties.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                    <p className="text-sm">没有找到符合条件的房源</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default MobileAdminProperties;
