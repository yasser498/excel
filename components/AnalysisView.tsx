import React from 'react';
import { AIAnalysisResult } from '../types';
import { Sparkles, Lightbulb, TrendingUp, CheckCircle, Target } from 'lucide-react';

interface AnalysisViewProps {
  analysis: AIAnalysisResult | null;
  loading: boolean;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis, loading }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/3 mb-4"></div>
        <div className="h-4 bg-gray-100 dark:bg-slate-700/50 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-100 dark:bg-slate-700/50 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-100 dark:bg-slate-700/50 rounded w-2/3"></div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-indigo-50 dark:border-slate-700 overflow-hidden transition-colors duration-300">
      <div className="bg-gradient-to-l from-indigo-600 to-blue-600 p-6 text-white">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-yellow-300" />
          <h2 className="text-2xl font-bold">تحليل الذكاء الاصطناعي</h2>
        </div>
        <p className="opacity-90 mt-2 text-sm lg:text-base leading-relaxed text-blue-50">
          {analysis.summary}
        </p>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Insights */}
        <div>
          <div className="flex items-center gap-2 mb-4 text-indigo-700 dark:text-indigo-400">
            <Lightbulb className="w-5 h-5" />
            <h3 className="text-lg font-bold">أهم الرؤى (Insights)</h3>
          </div>
          <ul className="space-y-3">
            {analysis.insights.map((insight, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-gray-700 dark:text-slate-300 text-sm border border-indigo-100 dark:border-indigo-800/50 transition-colors">
                <TrendingUp className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Predictions (New) */}
        <div>
          <div className="flex items-center gap-2 mb-4 text-purple-700 dark:text-purple-400">
            <Target className="w-5 h-5" />
            <h3 className="text-lg font-bold">توقعات مستقبلية</h3>
          </div>
          <ul className="space-y-3">
            {analysis.predictions?.map((pred, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-gray-700 dark:text-slate-300 text-sm border border-purple-100 dark:border-purple-800/50 transition-colors">
                <div className="w-4 h-4 rounded-full bg-purple-200 dark:bg-purple-800 text-purple-700 dark:text-purple-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <span>{pred}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        <div>
          <div className="flex items-center gap-2 mb-4 text-emerald-700 dark:text-emerald-400">
            <CheckCircle className="w-5 h-5" />
            <h3 className="text-lg font-bold">التوصيات المقترحة</h3>
          </div>
          <ul className="space-y-3">
            {analysis.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-gray-700 dark:text-slate-300 text-sm border border-emerald-100 dark:border-emerald-800/50 transition-colors">
                <div className="w-4 h-4 rounded-full bg-emerald-200 dark:bg-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  ✓
                </div>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;