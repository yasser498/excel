
import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { SheetData } from '../types';

interface ChartsViewProps {
  sheetData: SheetData;
  darkMode: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

const ChartsView: React.FC<ChartsViewProps> = ({ sheetData, darkMode }) => {
  const numericCols = sheetData.columnSummaries.filter(c => c.type === 'number');
  const catCols = sheetData.columnSummaries.filter(c => c.type === 'string');

  // Chart Theme Colors
  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#334155' : '#e2e8f0';
  const tooltipBg = darkMode ? '#1e293b' : '#ffffff';
  const tooltipBorder = darkMode ? '#334155' : '#f1f5f9';
  const tooltipText = darkMode ? '#f8fafc' : '#1e293b';

  // --- CHARTS LOGIC (Memoized for performance) ---

  // 1. Trend Analysis (Line/Area Chart)
  const trendChart = useMemo(() => {
    if (numericCols.length === 0) return null;
    
    // Try to find a Date/Sequence column
    const labelCol = catCols.find(c => 
      /date|time|year|month|day|تاريخ|وقت|سنة|شهر|يوم/i.test(c.name)
    ) || catCols[0];

    const valueCol = numericCols[0]; // Take first numeric column as default

    // If no label col exists, use index. Limit points for performance.
    const maxPoints = 50;
    const step = Math.ceil(sheetData.data.length / maxPoints);
    
    const data = sheetData.data
      .filter((_, i) => i % step === 0)
      .map((row, idx) => ({
        name: labelCol ? String(row[labelCol.name]) : `S-${idx * step}`,
        value: Number(row[valueCol.name]) || 0
      }));

    return {
      data,
      title: `تحليل الاتجاه: ${valueCol.name}`,
      xLabel: labelCol ? labelCol.name : 'السجل',
    };
  }, [sheetData, numericCols, catCols]);

  // 2. Category vs Value Chart (Bar Chart)
  const categoryValueChart = useMemo(() => {
    // Find a category with a reasonable number of unique values (2-15)
    const cat = catCols.find(c => c.uniqueCount > 1 && c.uniqueCount <= 15);
    const num = numericCols[0]; 
    
    if (cat && num) {
      // Aggregate sum of num by cat
      const agg: Record<string, number> = {};
      sheetData.data.forEach(row => {
        const key = String(row[cat.name]);
        const val = Number(row[num.name]);
        if (!isNaN(val)) agg[key] = (agg[key] || 0) + val;
      });
      
      const data = Object.entries(agg)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 20); // Limit bars

      return {
        data,
        title: `مجموع ${num.name} حسب ${cat.name}`
      };
    }
    return null;
  }, [sheetData, numericCols, catCols]);

  // 3. Composition (Pie Chart) - Compare numeric columns totals
  const compositionChart = useMemo(() => {
    if (numericCols.length > 1) {
      const data = numericCols.slice(0, 6).map(c => ({ name: c.name, value: c.sum || 0 })).filter(d => d.value > 0);
      if (data.length === 0) return null;
      return {
        data,
        title: 'توزيع القيم الرقمية'
      };
    }
    return null;
  }, [numericCols]);

  // 4. Top Text Frequencies
  const textCharts = useMemo(() => {
    return catCols
      .filter(c => c.frequencies && c.frequencies.length > 1 && c.uniqueCount < 50)
      .sort((a, b) => (b.uniqueCount || 0) - (a.uniqueCount || 0))
      .slice(0, 2)
      .map(c => ({
        title: `توزيع ${c.name}`,
        data: c.frequencies?.slice(0, 10).map(f => ({ name: f.name, value: f.count })) || [],
      }));
  }, [catCols]);

  if (sheetData.data.length === 0) {
    return (
      <div className="p-12 text-center text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-gray-300 dark:border-slate-700">
        لا توجد بيانات للعرض حسب الفلتر المختار.
      </div>
    );
  }

  return (
    <div className="space-y-8 mb-8 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Trend Area Chart */}
        {trendChart && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 col-span-1 lg:col-span-2">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
              {trendChart.title}
            </h3>
            <div className="h-80 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendChart.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} tick={{fontSize: 12, fill: axisColor}} minTickGap={30} />
                  <YAxis stroke={axisColor} tick={{fontSize: 12, fill: axisColor}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: `1px solid ${tooltipBorder}`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: tooltipBg, color: tooltipText }} 
                    itemStyle={{ color: tooltipText }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Categorical Bar Chart */}
        {categoryValueChart && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6">{categoryValueChart.title}</h3>
            <div className="h-80 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryValueChart.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} tick={{fontSize: 11, fill: axisColor}} interval={0} angle={-25} textAnchor="end" height={60} />
                  <YAxis stroke={axisColor} tick={{fontSize: 11, fill: axisColor}} />
                  <Tooltip 
                     cursor={{fill: darkMode ? '#334155' : '#f8fafc'}} 
                     contentStyle={{borderRadius: '8px', backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipText}}
                     itemStyle={{ color: tooltipText }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Text Frequency Charts */}
        {textCharts.map((chart, idx) => (
          <div key={`text-chart-${idx}`} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
             <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6">{chart.title}</h3>
             <div className="h-80 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart.data} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={gridColor} />
                  <XAxis type="number" stroke={axisColor} tick={{fontSize: 11, fill: axisColor}} />
                  <YAxis type="category" dataKey="name" width={100} stroke={axisColor} tick={{fontSize: 11, fill: axisColor}} />
                  <Tooltip 
                     cursor={{fill: darkMode ? '#334155' : '#f8fafc'}} 
                     contentStyle={{borderRadius: '8px', backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipText}}
                     itemStyle={{ color: tooltipText }}
                  />
                  <Bar dataKey="value" fill={COLORS[idx % COLORS.length]} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}

        {/* Composition Pie Chart */}
        {compositionChart && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6">{compositionChart.title}</h3>
            <div className="h-80 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={compositionChart.data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {compositionChart.data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={darkMode ? '#1e293b' : '#fff'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', backgroundColor: tooltipBg, borderColor: tooltipBorder, color: tooltipText}}
                    itemStyle={{ color: tooltipText }}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: axisColor }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartsView;
