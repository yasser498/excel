
import React, { useEffect, useState, useMemo } from 'react';
import { DatasetAnalysis, AIAnalysisResult, SheetData, FilterState } from '../types';
import { analyzeDatasetWithGemini } from '../services/geminiService';
import { recalculateSheetSummary } from '../services/excelService';
import AnalysisView from './AnalysisView';
import ChartsView from './ChartsView';
import FilterPanel from './FilterPanel';
import DataGrid from './DataGrid';
import ReportModal from './ReportModal';
import { LayoutDashboard, Database, AlertCircle, RefreshCcw, Calculator, FileSpreadsheet, AlignLeft, Filter, Table, Printer, FileText } from 'lucide-react';

interface DashboardProps {
  dataset: DatasetAnalysis;
  onReset: () => void;
  darkMode: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ dataset, onReset, darkMode }) => {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [errorAI, setErrorAI] = useState<string | null>(null);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  
  // Filtering State
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterState>({});
  const [activeTab, setActiveTab] = useState<'dashboard' | 'data'>('dashboard');

  // Report Modal State
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Load Initial AI Analysis
  useEffect(() => {
    const runAnalysis = async () => {
      setLoadingAI(true);
      setErrorAI(null);
      try {
        const result = await analyzeDatasetWithGemini(dataset);
        setAnalysis(result);
      } catch (err: any) {
        setErrorAI(err.message || 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي');
      } finally {
        setLoadingAI(false);
      }
    };

    if (dataset && !analysis) {
      runAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset]);

  // Reset filters when changing sheets
  useEffect(() => {
    setActiveFilters({});
  }, [activeSheetIndex]);

  const currentSheet = dataset.sheets[activeSheetIndex];

  // Apply Filters Logic (Memoized)
  const filteredSheet = useMemo(() => {
    const filteredRows = currentSheet.data.filter(row => {
      return Object.entries(activeFilters).every(([colName, filterValue]) => {
        const filter = filterValue as FilterState[string];
        const val = row[colName];
        
        if (filter.type === 'string' && filter.value) {
          const strVal = String(val).toLowerCase();
          const search = (filter.value as string).toLowerCase();
          return strVal.includes(search);
        }
        
        if (filter.type === 'number') {
           const numVal = Number(val);
           if (isNaN(numVal)) return false;
           if (filter.min !== undefined && numVal < filter.min) return false;
           if (filter.max !== undefined && numVal > filter.max) return false;
           return true;
        }

        return true;
      });
    });

    // Recalculate stats for charts based on filtered data
    return recalculateSheetSummary(currentSheet, filteredRows);
  }, [currentSheet, activeFilters]);


  const numericColumns = filteredSheet.columnSummaries.filter(c => c.type === 'number');
  const textColumns = filteredSheet.columnSummaries.filter(c => c.type === 'string' && c.uniqueCount > 0);
  const isFiltered = currentSheet.rowCount !== filteredSheet.rowCount;

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative print:hidden">
      
      {/* Side Filter Panel */}
      <FilterPanel 
        columns={currentSheet.columnSummaries}
        activeFilters={activeFilters}
        onFilterChange={setActiveFilters}
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        darkMode={darkMode}
      />

      {/* Report Modal */}
      <ReportModal 
        isOpen={isReportOpen} 
        onClose={() => setIsReportOpen(false)}
        data={filteredSheet.data}
        columns={filteredSheet.columnSummaries}
        fileName={dataset.fileName}
      />

      {/* Header Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-colors duration-300">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <LayoutDashboard className="w-7 h-7 text-blue-600 dark:text-blue-500" />
            لوحة التحليل التفاعلية
          </h1>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-slate-400">
            <span className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 px-3 py-1 rounded-full">
              <FileText className="w-3.5 h-3.5" />
              {dataset.fileName}
            </span>
            <span className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 px-3 py-1 rounded-full">
              <Database className="w-3.5 h-3.5" />
              {dataset.totalRows} سجل
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button 
             onClick={() => setIsReportOpen(true)}
             className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl transition shadow-md hover:shadow-lg font-bold"
          >
            <Printer className="w-5 h-5" />
            إصدار تقرير رسمي
          </button>

          <button 
             onClick={() => setIsFilterOpen(true)}
             className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border transition-all duration-200 font-medium
               ${Object.keys(activeFilters).length > 0 
                 ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300' 
                 : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700'}
             `}
          >
            <Filter className="w-5 h-5" />
            تصفية
            {Object.keys(activeFilters).length > 0 && (
              <span className="bg-blue-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full ml-1">
                {Object.keys(activeFilters).length}
              </span>
            )}
          </button>
          
          <button 
            onClick={onReset}
            className="flex-none p-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl text-gray-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-red-600 transition shadow-sm"
            title="إعادة تعيين"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* AI Analysis Section (Global) - Only visible on main tab */}
      {activeTab === 'dashboard' && (
        <div className="animate-fade-in-up">
          {errorAI && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-4 rounded-lg mb-6 flex items-center gap-2 border border-red-100 dark:border-red-800">
              <AlertCircle className="w-5 h-5" />
              <span>{errorAI}</span>
            </div>
          )}
          <AnalysisView analysis={analysis} loading={loadingAI} />
        </div>
      )}

      {/* Sheet Tabs & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200 dark:border-slate-800 pb-1">
        <div className="flex overflow-x-auto space-x-2 space-x-reverse scrollbar-hide">
          {dataset.sheets.map((sheet, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSheetIndex(idx)}
              className={`
                flex items-center gap-2 px-5 py-2.5 rounded-t-lg font-medium transition-all duration-200 whitespace-nowrap text-sm
                ${activeSheetIndex === idx 
                  ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800'}
              `}
            >
              <FileSpreadsheet className={`w-4 h-4 ${activeSheetIndex === idx ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'}`} />
              {sheet.sheetName}
            </button>
          ))}
        </div>
        
        <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-lg self-start sm:self-auto">
           <button
             onClick={() => setActiveTab('dashboard')}
             className={`px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'dashboard' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-500 dark:text-slate-400'}`}
           >
             <LayoutDashboard className="w-4 h-4" />
             لوحة البيانات
           </button>
           <button
             onClick={() => setActiveTab('data')}
             className={`px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'data' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-500 dark:text-slate-400'}`}
           >
             <Table className="w-4 h-4" />
             جدول البيانات
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="space-y-6 animate-fade-in min-h-[500px]">
        
        {/* VIEW 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <>
            {/* Stats Cards Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`
                 p-5 rounded-xl shadow-sm border flex items-center gap-4 transition-colors duration-300
                 ${isFiltered ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800' : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700'}
              `}>
                <div className={`p-3 rounded-lg ${isFiltered ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">{isFiltered ? 'السجلات المفلترة' : 'إجمالي السجلات'}</p>
                  <h4 className="text-2xl font-bold text-gray-800 dark:text-white flex items-baseline gap-2">
                    {filteredSheet.rowCount.toLocaleString()}
                    {isFiltered && <span className="text-xs text-gray-400 font-normal">من {currentSheet.rowCount}</span>}
                  </h4>
                </div>
              </div>
              
               {/* Dynamic Top Stat Cards based on Filtered Data */}
               {numericColumns.slice(0, 3).map((col, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                  <p className="text-sm text-gray-500 dark:text-slate-400 font-medium mb-1 truncate" title={col.name}>{col.name}</p>
                  <div className="flex justify-between items-end">
                    <h4 className="text-xl font-bold text-gray-800 dark:text-white truncate">
                      {col.sum ? col.sum.toLocaleString(undefined, { maximumFractionDigits: 1 }) : '-'}
                      <span className="text-xs text-gray-400 dark:text-slate-500 font-normal mr-1">مجموع</span>
                    </h4>
                  </div>
                   <div className="mt-2 pt-2 border-t border-gray-50 dark:border-slate-700 flex gap-3 text-xs text-gray-600 dark:text-slate-400">
                       <span>م: {col.average?.toFixed(1)}</span>
                       <span>Min: {col.min}</span>
                       <span>Max: {col.max}</span>
                   </div>
                </div>
              ))}
            </div>

            {/* Charts Area */}
            <ChartsView sheetData={filteredSheet} darkMode={darkMode} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Numeric Statistics Table */}
                {numericColumns.length > 0 && (
                  <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-gray-500 dark:text-slate-400" />
                      <h3 className="font-bold text-gray-800 dark:text-white">إحصائيات رقمية (مفلترة)</h3>
                    </div>
                    <div className="overflow-x-auto max-h-80">
                      <table className="w-full text-sm text-right relative">
                        <thead className="bg-gray-50 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 font-medium sticky top-0">
                          <tr>
                            <th className="px-6 py-3">العمود</th>
                            <th className="px-6 py-3">المتوسط</th>
                            <th className="px-6 py-3">أدنى</th>
                            <th className="px-6 py-3">أعلى</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                          {numericColumns.map((col, idx) => (
                            <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                              <td className="px-6 py-3 font-medium text-gray-800 dark:text-slate-200">{col.name}</td>
                              <td className="px-6 py-3 text-blue-600 dark:text-blue-400">{col.average?.toFixed(2)}</td>
                              <td className="px-6 py-3 text-gray-700 dark:text-slate-300">{col.min}</td>
                              <td className="px-6 py-3 text-gray-700 dark:text-slate-300">{col.max}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Text/Category Statistics Table */}
                {textColumns.length > 0 && (
                   <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                   <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center gap-2">
                     <AlignLeft className="w-5 h-5 text-gray-500 dark:text-slate-400" />
                     <h3 className="font-bold text-gray-800 dark:text-white">تحليل القيم النصية</h3>
                   </div>
                   <div className="overflow-x-auto max-h-80">
                     <table className="w-full text-sm text-right relative">
                       <thead className="bg-gray-50 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 font-medium sticky top-0">
                         <tr>
                           <th className="px-6 py-3">العمود</th>
                           <th className="px-6 py-3">قيم فريدة</th>
                           <th className="px-6 py-3">الأكثر تكراراً</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                         {textColumns.map((col, idx) => (
                           <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                             <td className="px-6 py-3 font-medium text-gray-800 dark:text-slate-200">{col.name}</td>
                             <td className="px-6 py-3 text-blue-600 dark:text-blue-400">{col.uniqueCount}</td>
                             <td className="px-6 py-3 text-emerald-600 dark:text-emerald-400 truncate max-w-[150px]" title={col.mostFrequent}>{col.mostFrequent}</td>
                           </tr>
                         ))}
                       </tbody>
                     </table>
                   </div>
                 </div>
                )}
            </div>
          </>
        )}

        {/* VIEW 2: DATA GRID */}
        {activeTab === 'data' && (
           <DataGrid data={filteredSheet.data} columns={filteredSheet.columns} />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
