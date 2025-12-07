
import React, { useState, useEffect } from 'react';
import { ExcelRow, ColumnSummary } from '../types';
import { Printer, X, Settings, LayoutTemplate, FileBadge } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ExcelRow[];
  columns: ColumnSummary[];
  fileName: string;
}

const LOGO_URL = "https://www.raed.net/img?id=1479707";

const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, data, columns, fileName }) => {
  const [title, setTitle] = useState('تقرير مستويات الطلاب');
  const [schoolName, setSchoolName] = useState('اسم المدرسة / الجهة');
  const [nameCol, setNameCol] = useState('');
  const [scoreCol, setScoreCol] = useState('');
  
  // Predict columns on open
  useEffect(() => {
    if (isOpen) {
      const foundName = columns.find(c => c.type === 'string' && /اسم|طالب|name|student/i.test(c.name))?.name || columns.find(c => c.type === 'string')?.name || '';
      const foundScore = columns.find(c => c.type === 'number' && /درجة|مجموع|score|total|mark|grade/i.test(c.name))?.name || columns.find(c => c.type === 'number')?.name || '';
      setNameCol(foundName);
      setScoreCol(foundScore);
    }
  }, [isOpen, columns]);

  const handlePrint = () => {
    window.print();
  };

  const calculateGrade = (score: number) => {
    if (score >= 90) return { label: 'ممتاز', color: 'text-green-700' };
    if (score >= 80) return { label: 'جيد جداً', color: 'text-blue-700' };
    if (score >= 70) return { label: 'جيد', color: 'text-indigo-700' };
    if (score >= 60) return { label: 'مقبول', color: 'text-yellow-700' };
    return { label: 'ضعيف', color: 'text-red-700' };
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/90 flex flex-col backdrop-blur-sm print:bg-white print:static print:z-auto">
      
      {/* Top Bar (Hidden on Print) */}
      <div className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center px-6 shadow-sm shrink-0 print:hidden">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
               <LayoutTemplate className="w-6 h-6" />
            </div>
            <div>
               <h2 className="font-bold text-lg text-gray-800 dark:text-white">منشئ التقارير الرسمي</h2>
               <p className="text-xs text-gray-500 dark:text-slate-400">معاينة حية للطباعة (Live Preview)</p>
            </div>
         </div>
         <div className="flex items-center gap-3">
            <button onClick={onClose} className="px-4 py-2 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
               إلغاء
            </button>
            <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-md hover:shadow-lg transition-all">
               <Printer className="w-5 h-5" />
               طباعة التقرير
            </button>
         </div>
      </div>

      <div className="flex flex-1 overflow-hidden print:block print:overflow-visible print:h-auto">
         
         {/* Settings Panel (Left Side) - Hidden on Print */}
         <div className="w-80 bg-white dark:bg-slate-800 border-l border-gray-200 dark:border-slate-700 overflow-y-auto p-6 shrink-0 print:hidden shadow-xl z-10">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100 dark:border-slate-700">
               <Settings className="w-5 h-5 text-gray-500" />
               <h3 className="font-bold text-gray-700 dark:text-slate-200">إعدادات الكليشة</h3>
            </div>

            <div className="space-y-6">
               <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">عنوان التقرير</label>
                  <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2.5 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
               </div>

               <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">اسم المدرسة / الجهة</label>
                  <input type="text" value={schoolName} onChange={e => setSchoolName(e.target.value)} className="w-full p-2.5 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
               </div>

               <div className="pt-4 border-t border-gray-100 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-4">
                     <FileBadge className="w-5 h-5 text-gray-500" />
                     <h3 className="font-bold text-gray-700 dark:text-slate-200">البيانات</h3>
                  </div>
                  
                  <div className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-400 mb-1">عمود اسم الطالب</label>
                        <select value={nameCol} onChange={e => setNameCol(e.target.value)} className="w-full p-2.5 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white">
                           {columns.filter(c => c.type === 'string').map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-400 mb-1">عمود الدرجة (للتصنيف)</label>
                        <select value={scoreCol} onChange={e => setScoreCol(e.target.value)} className="w-full p-2.5 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white">
                           <option value="">-- بدون تصنيف --</option>
                           {columns.filter(c => c.type === 'number').map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                     </div>
                  </div>
               </div>
               
               <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                  <strong>ملاحظة:</strong> سيتم طباعة التقرير كما يظهر في المعاينة تماماً. تأكد من صحة البيانات قبل الطباعة.
               </div>
            </div>
         </div>

         {/* Preview Area (Right Side) - Visible on Screen & Print */}
         <div className="flex-1 bg-gray-100 dark:bg-slate-900/50 p-8 overflow-y-auto flex justify-center print:p-0 print:bg-white print:overflow-visible">
            
            {/* The Paper (A4 Dimensions) */}
            <div className="bg-white w-[210mm] min-h-[297mm] shadow-2xl relative print:shadow-none print:w-full print:m-0 print:h-auto print:border-none box-border text-black font-cairo">
               
               {/* Watermark */}
               <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden">
                  <img src={LOGO_URL} alt="Watermark" className="w-[70%] opacity-[0.08]" />
               </div>

               <div className="relative z-10 p-[15mm] flex flex-col h-full">
                  
                  {/* Official Klisha Header */}
                  <header className="flex justify-between items-start border-b-2 border-double border-gray-800 pb-6 mb-8">
                     <div className="text-center w-1/3 pt-1 space-y-1">
                        <p className="font-bold text-sm">المملكة العربية السعودية</p>
                        <p className="font-bold text-sm">وزارة التعليم</p>
                        <p className="text-sm font-medium">{schoolName}</p>
                        <p className="text-xs text-gray-500 mt-2">نظام التحليل الذكي</p>
                     </div>
                     <div className="text-center w-1/3">
                        <img src={LOGO_URL} alt="Logo" className="h-28 mx-auto object-contain drop-shadow-sm" />
                     </div>
                     <div className="text-center w-1/3 pt-1 space-y-1 text-sm">
                        <p className="font-bold">التاريخ: <span className="font-normal">{new Date().toLocaleDateString('ar-SA')}</span></p>
                        <p className="font-bold">الموافق: <span className="font-normal">{new Date().toLocaleDateString('en-US')}</span></p>
                        <p className="font-bold">الملف: <span className="font-normal truncate max-w-[150px] inline-block align-bottom">{fileName}</span></p>
                     </div>
                  </header>

                  <h1 className="text-2xl font-bold text-center mb-10 decoration-2 underline-offset-8 border-b border-gray-300 pb-4 inline-block mx-auto min-w-[300px]">
                     {title}
                  </h1>

                  {/* Data Table */}
                  <div className="flex-grow">
                     <table className="w-full border-collapse border border-gray-800 text-sm">
                        <thead>
                           <tr className="bg-gray-100 print:bg-gray-200">
                              <th className="border border-gray-600 p-2 w-12 text-center bg-gray-200 text-gray-900">#</th>
                              <th className="border border-gray-600 p-2 text-right bg-gray-200 text-gray-900">اسم الطالب</th>
                              {scoreCol && (
                                 <>
                                    <th className="border border-gray-600 p-2 text-center w-24 bg-gray-200 text-gray-900">الدرجة</th>
                                    <th className="border border-gray-600 p-2 text-center w-32 bg-gray-200 text-gray-900">التقدير</th>
                                 </>
                              )}
                              <th className="border border-gray-600 p-2 text-right bg-gray-200 w-1/4 text-gray-900">ملاحظات</th>
                           </tr>
                        </thead>
                        <tbody>
                           {data.map((row, idx) => {
                              const name = nameCol ? row[nameCol] : '-';
                              const score = scoreCol ? Number(row[scoreCol]) : 0;
                              const grade = scoreCol ? calculateGrade(score) : null;

                              return (
                                 <tr key={idx} className="break-inside-avoid">
                                    <td className="border border-gray-600 p-2 text-center font-bold text-gray-700">{idx + 1}</td>
                                    <td className="border border-gray-600 p-2 font-bold text-gray-800">{name}</td>
                                    {scoreCol && (
                                       <>
                                          <td className="border border-gray-600 p-2 text-center font-mono text-base">{score}</td>
                                          <td className={`border border-gray-600 p-2 text-center font-bold text-white print:text-black print:font-extrabold`}>
                                            <span className={`print:hidden px-2 py-0.5 rounded-full text-xs ${grade?.color.replace('text-', 'bg-').replace('700', '100')} ${grade?.color}`}>
                                              {grade?.label}
                                            </span>
                                            <span className="hidden print:inline">
                                              {grade?.label}
                                            </span>
                                          </td>
                                       </>
                                    )}
                                    <td className="border border-gray-600 p-2"></td>
                                 </tr>
                              );
                           })}
                           {data.length === 0 && (
                             <tr>
                               <td colSpan={5} className="p-8 text-center text-gray-500 border border-gray-600">لا توجد بيانات للعرض حسب التصفية الحالية</td>
                             </tr>
                           )}
                        </tbody>
                     </table>
                  </div>

                  {/* Signatures Footer */}
                  <div className="mt-16 flex justify-between items-end px-8 break-inside-avoid">
                     <div className="text-center w-1/3">
                        <p className="font-bold mb-10 text-base">مدير المدرسة</p>
                        <p className="text-gray-400">..............................</p>
                     </div>
                     <div className="text-center w-1/3">
                        <p className="font-bold mb-10 text-base">المرشد الطلابي</p>
                        <p className="text-gray-400">..............................</p>
                     </div>
                     <div className="text-center w-1/3">
                        <p className="font-bold mb-10 text-base">ختم المدرسة</p>
                        <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-full mx-auto flex items-center justify-center text-gray-300 text-xs">
                           مكان الختم
                        </div>
                     </div>
                  </div>

               </div>
            </div>
         </div>

      </div>
      
      {/* Print Styles Injection */}
      <style>{`
        @media print {
          @page { margin: 0; size: A4; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
          /* Force hide everything that isn't the print preview area */
        }
      `}</style>
    </div>
  );
};

export default ReportModal;
