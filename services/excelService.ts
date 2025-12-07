
import * as XLSX from 'xlsx';
import { DatasetAnalysis, ColumnSummary, SheetData, ExcelRow } from '../types';

// Helper to calculate Median
const calculateMedian = (values: number[]): number => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

// Helper to calculate Standard Deviation
const calculateStdDev = (values: number[], mean: number): number => {
  if (values.length === 0) return 0;
  const squareDiffs = values.map(value => Math.pow(value - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquareDiff);
};

// --- Re-usable Analysis Logic ---
const analyzeColumns = (data: ExcelRow[], columns: string[]): ColumnSummary[] => {
  return columns.map(col => {
    const rawValues = data.map(row => row[col]).filter(v => v !== "" && v !== null && v !== undefined);
    
    // Determine type based on majority
    const numValues = rawValues.filter(v => !isNaN(Number(v)) && typeof v !== 'boolean' && String(v).trim() !== '');
    // If > 80% are numbers, treat as number
    const isNumeric = rawValues.length > 0 && numValues.length > rawValues.length * 0.8;

    if (isNumeric) {
      const numbers = numValues.map(v => Number(v));
      const sum = numbers.reduce((a, b) => a + b, 0);
      const average = sum / numbers.length;
      const median = calculateMedian(numbers);
      const stdDev = calculateStdDev(numbers, average);

      return {
        name: col,
        type: 'number',
        uniqueCount: new Set(rawValues).size,
        min: Math.min(...numbers),
        max: Math.max(...numbers),
        average: average,
        sum: sum,
        median: median,
        stdDev: stdDev
      };
    } else {
       // Text Analysis: Calculate frequencies
       const freqMap: Record<string, number> = {};
       rawValues.forEach(v => {
           const val = String(v).trim();
           if(val) freqMap[val] = (freqMap[val] || 0) + 1;
       });
       
       const sortedFreq = Object.entries(freqMap)
           .sort((a, b) => b[1] - a[1])
           .slice(0, 10) // Keep top 10
           .map(([name, count]) => ({ name, count }));

       return {
        name: col,
        type: 'string',
        uniqueCount: new Set(rawValues).size,
        frequencies: sortedFreq,
        mostFrequent: sortedFreq.length > 0 ? sortedFreq[0].name : undefined
      };
    }
  });
};

// Smart Header Detection
const findHeaderRowIndex = (rawSheetData: any[][]): number => {
  let maxCols = 0;
  let headerIndex = 0;
  const limit = Math.min(rawSheetData.length, 20);
  
  for (let i = 0; i < limit; i++) {
    const row = rawSheetData[i];
    if (!row) continue;
    const nonEmptyCount = row.filter(cell => cell !== null && cell !== undefined && String(cell).trim() !== '').length;
    if (nonEmptyCount > maxCols) {
      maxCols = nonEmptyCount;
      headerIndex = i;
    }
  }
  return headerIndex;
};

const processSheet = (sheetName: string, worksheet: XLSX.WorkSheet): SheetData | null => {
  const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
  if (rawData.length === 0) return null;

  const headerRowIndex = findHeaderRowIndex(rawData);
  const headerRow = rawData[headerRowIndex];
  const keys = headerRow.map(h => String(h).trim());
  const dataRows = rawData.slice(headerRowIndex + 1);
  
  const jsonData = dataRows.map(row => {
    const obj: any = {};
    keys.forEach((key, index) => {
      if (key) {
        obj[key] = row[index] !== undefined ? row[index] : "";
      }
    });
    return obj;
  }).filter(row => Object.values(row).some(v => v !== ""));

  if (jsonData.length === 0) return null;

  const columns = keys.filter(k => k !== "");
  const columnSummaries = analyzeColumns(jsonData, columns);

  return {
    sheetName,
    rowCount: jsonData.length,
    columns,
    columnSummaries,
    data: jsonData
  };
};

// --- Exported Functions ---

// Called when filtering to update charts/stats dynamically without re-parsing Excel
export const recalculateSheetSummary = (originalSheet: SheetData, filteredRows: ExcelRow[]): SheetData => {
  const columnSummaries = analyzeColumns(filteredRows, originalSheet.columns);
  return {
    ...originalSheet,
    rowCount: filteredRows.length,
    data: filteredRows,
    columnSummaries
  };
};

export const parseExcelFile = async (file: File): Promise<DatasetAnalysis> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        const sheets: SheetData[] = [];
        let totalRows = 0;

        workbook.SheetNames.forEach(sheetName => {
          const sheetAnalysis = processSheet(sheetName, workbook.Sheets[sheetName]);
          if (sheetAnalysis) {
            sheets.push(sheetAnalysis);
            totalRows += sheetAnalysis.rowCount;
          }
        });

        if (sheets.length === 0) {
          reject(new Error("لم يتم العثور على بيانات صالحة في أي ورقة عمل."));
          return;
        }

        resolve({
          fileName: file.name,
          totalRows,
          sheets
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};
