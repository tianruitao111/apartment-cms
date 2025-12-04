import React, { useEffect, useRef } from 'react';

// --- Simple Bar Chart Component ---
interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  title?: string;
  height?: number;
  showValues?: boolean;
}

export const BarChart: React.FC<BarChartProps> = ({ 
  data, 
  title, 
  height = 200,
  showValues = true 
}) => {
  // 确保数据有效
  const validData = data.map(d => ({
    ...d,
    value: typeof d.value === 'number' && !isNaN(d.value) ? d.value : 0
  }));
  const maxValue = Math.max(...validData.map(d => d.value), 0);
  
  return (
    <div className="w-full">
      {title && <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="space-y-2" style={{ height: `${height}px` }}>
        {validData.map((item, index) => (
          <div key={index} className="flex items-center gap-3 group">
            <span className="text-xs text-slate-500 w-20 truncate">{item.label}</span>
            <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden relative">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  item.color || 'bg-blue-500'
                } group-hover:opacity-90`}
                style={{ 
                  width: maxValue > 0 ? `${(item.value / maxValue) * 100}%` : '0%' 
                }}
              >
                {showValues && item.value > 0 && (
                  <span className="text-xs text-white font-medium px-2 h-full flex items-center">
                    {item.value}
                  </span>
                )}
              </div>
            </div>
            {showValues && (
              <span className="text-xs font-medium text-slate-700 w-12 text-right">
                {item.value}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Line Chart Component ---
interface LineChartProps {
  data: { x: string; y: number }[];
  title?: string;
  height?: number;
  color?: string;
}

export const LineChart: React.FC<LineChartProps> = ({ 
  data, 
  title, 
  height = 200,
  color = '#3b82f6'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (data.length === 0) return;
    
    const padding = 40;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    
    const maxY = Math.max(...data.map(d => d.y));
    const minY = Math.min(...data.map(d => d.y));
    const yRange = maxY - minY;
    
    // Draw grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvas.width - padding, y);
      ctx.stroke();
    }
    
    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    
    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      const y = padding + chartHeight - ((point.y - minY) / yRange) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    
    ctx.stroke();
    
    // Draw points
    ctx.fillStyle = color;
    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      const y = padding + chartHeight - ((point.y - minY) / yRange) * chartHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });
    
    // Draw labels
    ctx.fillStyle = '#64748b';
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    
    data.forEach((point, index) => {
      const x = padding + (chartWidth / (data.length - 1)) * index;
      ctx.fillText(point.x, x, canvas.height - 10);
    });
    
  }, [data, color]);
  
  return (
    <div className="w-full">
      {title && <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={height}
          className="w-full h-full"
        />
      </div>
    </div>
  );
};

// --- Pie Chart Component ---
interface PieChartProps {
  data: { label: string; value: number; color: string }[];
  title?: string;
  size?: number;
}

export const PieChart: React.FC<PieChartProps> = ({ 
  data, 
  title, 
  size = 200 
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center">
        {title && <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>}
        <div 
          className="rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400"
          style={{ width: size, height: size }}
        >
          暂无数据
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col items-center">
      {title && <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 100 100">
          {data.reduce((acc, item, index) => {
            // 确保值是有效的数字
            const validValue = typeof item.value === 'number' && !isNaN(item.value) ? item.value : 0;
            const percentage = (validValue / total) * 100;
            const startAngle = acc;
            const endAngle = startAngle + (percentage * 3.6);
            
            if (percentage > 0) {
              const startRad = (startAngle - 90) * Math.PI / 180;
              const endRad = (endAngle - 90) * Math.PI / 180;
              
              const largeArc = percentage > 50 ? 1 : 0;
              const x1 = 50 + 40 * Math.cos(startRad);
              const y1 = 50 + 40 * Math.sin(startRad);
              const x2 = 50 + 40 * Math.cos(endRad);
              const y2 = 50 + 40 * Math.sin(endRad);
              
              // 检查所有坐标值是否有效
              if (!isNaN(x1) && !isNaN(y1) && !isNaN(x2) && !isNaN(y2)) {
                const pathData = `
                  M 50 50
                  L ${x1} ${y1}
                  A 40 40 0 ${largeArc} 1 ${x2} ${y2}
                  Z
                `;
                
                return (
                  <g key={index}>
                    <path 
                      d={pathData} 
                      fill={item.color}
                      className="hover:opacity-80 transition-opacity cursor-pointer"
                    />
                  </g>
                );
              }
            }
            
            return null;
          }, 0)}
          <circle cx="50" cy="50" r="25" fill="white" />
        </svg>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-800">{total}</div>
            <div className="text-xs text-slate-500">总计</div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 space-y-2 w-full max-w-xs">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-slate-600">{item.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-800">{item.value}</span>
              <span className="text-slate-400 text-xs">
                ({Math.round((item.value / total) * 100)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Stats Card with Mini Chart ---
interface StatsCardProps {
  title: string;
  value: string | number;
  change?: { value: number; type: 'increase' | 'decrease' | 'neutral' };
  chartData?: number[];
  color?: string;
  icon?: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  change, 
  chartData = [],
  color = '#3b82f6',
  icon 
}) => {
  const maxChartValue = Math.max(...chartData, 1);
  
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <div className="mt-2 flex flex-col">
            <span className="text-2xl font-bold text-slate-900">{value}</span>
            {change && (
              <span className={`text-xs mt-1 flex items-center gap-1 ${
                change.type === 'increase' ? 'text-green-600' :
                change.type === 'decrease' ? 'text-red-600' : 'text-slate-400'
              }`}>
                {change.type === 'increase' ? '↗' : change.type === 'decrease' ? '↘' : '→'}
                {Math.abs(change.value)}%
              </span>
            )}
          </div>
        </div>
        {icon && (
          <div className="p-3 rounded-xl bg-slate-50">
            {icon}
          </div>
        )}
      </div>
      
      {chartData.length > 0 && (
        <div className="flex items-end gap-px h-12 mt-2">
          {chartData.map((val, index) => (
            <div 
              key={index}
              className="flex-1 bg-slate-200 rounded-t hover:bg-blue-400 transition-colors"
              style={{ 
                height: `${(val / maxChartValue) * 100}%`,
                backgroundColor: index === chartData.length - 1 ? color : '#cbd5e1'
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// --- Dashboard Metrics Grid ---
interface MetricsGridProps {
  metrics: Array<{
    title: string;
    value: string | number;
    change?: { value: number; type: 'increase' | 'decrease' | 'neutral' };
    chartData?: number[];
    color?: string;
    icon: React.ReactNode;
  }>;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <StatsCard key={index} {...metric} />
      ))}
    </div>
  );
};

// Chart components are already exported individually above