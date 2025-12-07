
import React from 'react';
import { ColumnSummary, FilterState } from '../types';
import { Filter, X, Search } from 'lucide-react';

interface FilterPanelProps {
  columns: ColumnSummary[];
  activeFilters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ columns, activeFilters, onFilterChange, isOpen, onClose, darkMode }) => {
  
  const handleStringFilter = (colName: string, value: string) => {
    onFilterChange({
      ...activeFilters,
      [colName]: { ...activeFilters[colName], type: 'string', value }
    });
  };

  const handleNumberFilter = (colName: string, type: 'min' | 'max', value: string) => {
    const num = value === '' ? undefined : Number(value);
    const current = activeFilters[colName] || { type: 'number' };
    
    onFilterChange({
      ...activeFilters,
      [colName]: { ...current, type: 'number', [type]: num }
    });
  };

  const clearFilter = (colName: string) => {
    const newFilters = { ...activeFilters };
    delete newFilters[colName];
    onFilterChange(newFilters);
  };

  const clearAll = () => {
    onFilterChange({});
  };

  if (!isOpen) return null;

  return (
    <div className={`
      fixed inset-y-0 right-0 z-50 w-80 bg-white dark:bg-slate-900 shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-gray-200 dark:border-slate-800 overflow-y-auto
      ${isOpen ? 'translate-x-0' : 'translate-x-full'}
    `}>
      <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-800 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="font-bold text-lg text-gray-800 dark:text-white">تصفية البيانات</h2>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 space-y-6">
        {Object.keys(activeFilters).length > 0 && (
          <button 
            onClick={clearAll}
            className="w-full text-sm text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 underline mb-2 text-right"
          >
            إلغاء جميع الفلاتر
          </button>
        )}

        {columns.map((col) => (
          <div key={col.name} className="space-y-2">
            <div className="flex justify-between items-center">
               <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 block truncate w-full" title={col.name}>
                {col.name}
              </label>
              {activeFilters[col.name] && (
                <button onClick={() => clearFilter(col.name)} className="text-xs text-red-500">مسح</button>
              )}
            </div>
            
            {col.type === 'string' ? (
              <div className="relative">
                <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="بحث..."
                  className="w-full pl-3 pr-9 py-2 text-sm border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  value={(activeFilters[col.name]?.value as string) || ''}
                  onChange={(e) => handleStringFilter(col.name, e.target.value)}
                />
                {col.frequencies && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {col.frequencies.slice(0, 4).map(freq => (
                      <button
                        key={freq.name}
                        onClick={() => handleStringFilter(col.name, freq.name)}
                        className="text-[10px] px-2 py-1 bg-gray-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-gray-600 dark:text-slate-400 rounded-full border border-gray-200 dark:border-slate-700 truncate max-w-[100%]"
                      >
                        {freq.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  className="w-1/2 p-2 text-sm border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-slate-200 outline-none focus:border-blue-500"
                  value={activeFilters[col.name]?.min ?? ''}
                  onChange={(e) => handleNumberFilter(col.name, 'min', e.target.value)}
                />
                <span className="text-gray-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="w-1/2 p-2 text-sm border border-gray-300 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-slate-200 outline-none focus:border-blue-500"
                  value={activeFilters[col.name]?.max ?? ''}
                  onChange={(e) => handleNumberFilter(col.name, 'max', e.target.value)}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterPanel;
