
export interface ExcelRow {
  [key: string]: any;
}

export interface ColumnSummary {
  name: string;
  type: 'number' | 'string' | 'date' | 'boolean';
  uniqueCount: number;
  min?: number;
  max?: number;
  average?: number;
  sum?: number;
  median?: number;
  stdDev?: number;
  // Text Analysis Fields
  frequencies?: { name: string; count: number }[];
  mostFrequent?: string;
}

export interface SheetData {
  sheetName: string;
  rowCount: number;
  columns: string[];
  columnSummaries: ColumnSummary[];
  data: ExcelRow[];
}

export interface DatasetAnalysis {
  fileName: string;
  totalRows: number;
  sheets: SheetData[];
}

export interface AIAnalysisResult {
  summary: string;
  insights: string[];
  recommendations: string[];
  predictions: string[];
}

// New Types for Filtering
export interface FilterState {
  [columnName: string]: {
    type: 'string' | 'number';
    value?: string | string[]; // For text (search or multiselect)
    min?: number; // For numbers
    max?: number; // For numbers
  };
}
