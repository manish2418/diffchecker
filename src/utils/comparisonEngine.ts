import { ExcelData, findKeyColumn } from './excelParser';

export interface Change {
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  key: string;
  field: string;
  oldValue: any;
  newValue: any;
  rowIndex?: number;
}

export interface ComparisonResult {
  changes: Change[];
  summary: {
    totalChanges: number;
    added: number;
    removed: number;
    modified: number;
    unchanged: number;
  };
  keyColumn: string;
}

export const compareExcelSheets = (
  prevData: ExcelData[],
  currentData: ExcelData[]
): ComparisonResult[] => {
  const results: ComparisonResult[] = [];
  
  prevData.forEach((prevSheet, sheetIndex) => {
    const currentSheet = currentData.find(
      (s) => s.sheetName === prevSheet.sheetName
    ) || currentData[sheetIndex] || currentData[0];
    
    if (!currentSheet) return;
    
    const keyColumn = findKeyColumn(prevSheet.headers) || prevSheet.headers[0];
    const changes: Change[] = [];
    
    const prevMap = new Map<string, Record<string, any>>();
    prevSheet.data.forEach((row) => {
      const key = String(row[keyColumn] || '');
      if (key) prevMap.set(key, row);
    });
    
    const currentMap = new Map<string, Record<string, any>>();
    currentSheet.data.forEach((row) => {
      const key = String(row[keyColumn] || '');
      if (key) currentMap.set(key, row);
    });
    
    const allKeys = new Set([...prevMap.keys(), ...currentMap.keys()]);
    
    allKeys.forEach((key) => {
      const prevRow = prevMap.get(key);
      const currentRow = currentMap.get(key);
      
      if (!prevRow && currentRow) {
        prevSheet.headers.forEach((header) => {
          changes.push({
            type: 'added',
            key,
            field: header,
            oldValue: null,
            newValue: currentRow[header],
          });
        });
      } else if (prevRow && !currentRow) {
        prevSheet.headers.forEach((header) => {
          changes.push({
            type: 'removed',
            key,
            field: header,
            oldValue: prevRow[header],
            newValue: null,
          });
        });
      } else if (prevRow && currentRow) {
        prevSheet.headers.forEach((header) => {
          const oldVal = prevRow[header];
          const newVal = currentRow[header];
          
          if (String(oldVal) !== String(newVal)) {
            changes.push({
              type: 'modified',
              key,
              field: header,
              oldValue: oldVal,
              newValue: newVal,
            });
          } else {
            changes.push({
              type: 'unchanged',
              key,
              field: header,
              oldValue: oldVal,
              newValue: newVal,
            });
          }
        });
      }
    });
    
    const summary = {
      totalChanges: changes.filter((c) => c.type !== 'unchanged').length,
      added: changes.filter((c) => c.type === 'added').length,
      removed: changes.filter((c) => c.type === 'removed').length,
      modified: changes.filter((c) => c.type === 'modified').length,
      unchanged: changes.filter((c) => c.type === 'unchanged').length,
    };
    
    results.push({
      changes,
      summary,
      keyColumn,
    });
  });
  
  return results;
};

export const calculateChangeValue = (oldValue: any, newValue: any): number => {
  const oldNum = parseFloat(String(oldValue)) || 0;
  const newNum = parseFloat(String(newValue)) || 0;
  return newNum - oldNum;
};

export const calculatePercentageChange = (oldValue: any, newValue: any): number => {
  const oldNum = parseFloat(String(oldValue)) || 0;
  if (oldNum === 0) return newValue ? 100 : 0;
  const newNum = parseFloat(String(newValue)) || 0;
  return ((newNum - oldNum) / oldNum) * 100;
};
