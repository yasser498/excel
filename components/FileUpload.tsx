import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, Loader2 } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcess(e.target.files[0]);
    }
  };

  const validateAndProcess = (file: File) => {
    const validTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
    const validExt = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    
    if (validExt) {
      onFileSelect(file);
    } else {
      alert('الرجاء رفع ملف Excel صالح (.xlsx أو .xls)');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-10">
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ease-in-out
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-white dark:bg-slate-800'}
          ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInput}
          className="hidden"
          accept=".xlsx, .xls"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className={`p-4 rounded-full transition-colors ${isDragging ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-slate-700'}`}>
            {isProcessing ? (
               <Loader2 className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin" />
            ) : (
               <FileSpreadsheet className={`w-10 h-10 ${isDragging ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-slate-400'}`} />
            )}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-700 dark:text-slate-200">
              {isProcessing ? 'جاري تحليل الملف...' : 'ارفع ملف Excel لتحليله'}
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              اسحب وأفلت الملف هنا، أو 
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="mx-1 text-blue-600 dark:text-blue-400 hover:underline font-medium focus:outline-none"
              >
                اضغط للتصفح
              </button>
            </p>
          </div>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-4">يدعم ملفات .xlsx و .xls</p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;