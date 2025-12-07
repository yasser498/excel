import React, { useState, useEffect } from 'react';
import { parseExcelFile } from './services/excelService';
import { DatasetAnalysis } from './types';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import { Moon, Sun } from 'lucide-react';

function App() {
  const [dataset, setDataset] = useState<DatasetAnalysis | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(true);

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const data = await parseExcelFile(file);
      setDataset(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ غير متوقع أثناء معالجة الملف.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setDataset(null);
    setError(null);
  };

  return (
    <div className={`${darkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-cairo transition-colors duration-300" dir="rtl">
        {/* Navbar */}
        <nav className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center gap-2">
                 <div className="bg-blue-600 w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/30">
                   Ai
                 </div>
                 <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-slate-100">محلل البيانات الذكي</span>
              </div>
              <div className="flex items-center gap-4">
                 <button 
                  onClick={toggleDarkMode}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400 transition-colors"
                  aria-label="تبديل الوضع الليلي"
                 >
                   {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                 </button>
                 <span className="text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-md border border-blue-100 dark:border-blue-800/50">
                   Gemini Powered
                 </span>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-grow transition-colors duration-300">
          {!dataset ? (
            <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
               <div className="text-center mb-10 max-w-2xl">
                 <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
                   حول بياناتك إلى <span className="text-blue-600 dark:text-blue-400">قرارات ذكية</span>
                 </h1>
                 <p className="text-lg text-slate-600 dark:text-slate-400">
                   قم برفع ملف Excel الخاص بك وسنقوم بإنشاء لوحة تحكم تفاعلية مع تحليل متقدم مدعوم بالذكاء الاصطناعي فوراً.
                 </p>
               </div>
               
               <FileUpload onFileSelect={handleFileSelect} isProcessing={isProcessing} />

               {error && (
                 <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg max-w-lg text-center animate-fade-in">
                   {error}
                 </div>
               )}
            </div>
          ) : (
            <Dashboard dataset={dataset} onReset={handleReset} darkMode={darkMode} />
          )}
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 mt-auto transition-colors duration-300">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm text-gray-500 dark:text-slate-500">
              &copy; {new Date().getFullYear()} Excel AI Analyst. Built with React, Tailwind & Google Gemini.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;