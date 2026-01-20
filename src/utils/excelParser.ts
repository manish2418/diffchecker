import * as XLSX from 'xlsx';

export interface ExcelData {
  sheetName: string;
  headers: string[];
  rows: any[][];
  data: Record<string, any>[];
}

export const parseExcelFile = async (file: File): Promise<ExcelData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        const sheets: ExcelData[] = [];
        
        workbook.SheetNames.forEach((sheetName) => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
          
          if (jsonData.length === 0) {
            return;
          }
          
          const headers = (jsonData[0] as any[]).map((h: any) => String(h || ''));
          const rows = jsonData.slice(1) as any[][];
          
          const dataObjects = rows.map((row) => {
            const obj: Record<string, any> = {};
            headers.forEach((header, index) => {
              obj[header] = row[index] ?? '';
            });
            return obj;
          });
          
          sheets.push({
            sheetName,
            headers,
            rows,
            data: dataObjects,
          });
        });
        
        resolve(sheets);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

export const findKeyColumn = (headers: string[]): string | null => {
  const commonKeys = ['id', 'key', 'name', 'code', 'sku', 'product', 'item'];
  
  for (const key of commonKeys) {
    const found = headers.find(
      (h) => h.toLowerCase().includes(key.toLowerCase())
    );
    if (found) return found;
  }
  
  return headers[0] || null;
};
