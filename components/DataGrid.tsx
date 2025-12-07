
import React, { useState } from 'react';
import { ExcelRow } from '../types';
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface DataGridProps {
  data: ExcelRow[];
  columns: string[];
}

const ROWS_PER_PAGE = 20;

const DataGrid: React.FC<DataGridProps> = ({ data, columns }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  // Sorting
  const sortedData = React.useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const currentData = sortedData.slice(startIndex, startIndex + ROWS_PER_PAGE);

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const renderSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-3 h-3 text-blue-500" /> 
      : <ArrowDown className="w-3 h-3 text-blue-500" />;
  };

  if (data.length === 0) {
    return (
        <div className="p-8 text-center text-gray-500 dark:text-slate-400">لا توجد بيانات تطابق الفلتر الحالي</div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col h-full">
      <div className="overflow-x-auto flex-grow">
        <table className="min-w-full text-sm text-right divide-y divide-gray-200 dark:divide-slate-700">
          <thead className="bg-gray-50 dark:bg-slate-700/50 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-500 dark:text-slate-400 w-16">#</th>
              {columns.map((col) => (
                <th 
                  key={col} 
                  className="px-4 py-3 font-semibold text-gray-700 dark:text-slate-200 cursor-pointer group hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  onClick={() => requestSort(col)}
                >
                  <div className="flex items-center gap-2">
                    {col}
                    {renderSortIcon(col)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700 bg-white dark:bg-slate-800">
            {currentData.map((row, idx) => (
              <tr key={idx} className="hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors">
                <td className="px-4 py-3 text-gray-400 dark:text-slate-500 text-xs font-mono">
                  {startIndex + idx + 1}
                </td>
                {columns.map((col) => (
                  <td key={`${idx}-${col}`} className="px-4 py-3 text-gray-600 dark:text-slate-300 whitespace-nowrap max-w-xs truncate" title={String(row[col])}>
                    {row[col] !== undefined ? String(row[col]) : '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="border-t border-gray-200 dark:border-slate-700 px-4 py-3 bg-gray-50 dark:bg-slate-800 flex items-center justify-between">
        <div className="text-sm text-gray-500 dark:text-slate-400">
          عرض <span className="font-medium text-gray-800 dark:text-white">{startIndex + 1}</span> إلى <span className="font-medium text-gray-800 dark:text-white">{Math.min(startIndex + ROWS_PER_PAGE, sortedData.length)}</span> من <span className="font-medium text-gray-800 dark:text-white">{sortedData.length}</span> سجل
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-700 dark:text-slate-300 px-2">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataGrid;
