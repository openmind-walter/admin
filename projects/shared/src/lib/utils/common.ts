import * as XLSX from "xlsx";

export function safeParseFloat(value: any) {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Converts JSON data to Excel and triggers a download.
 *
 * @param jsonData - Array of objects, each representing a row in Excel.
 * @param fileName - The name of the resulting Excel file.
 */
export function downloadJSONAsExcel<T>(jsonData: T[], fileName: string): void {
  // Create a new workbook
  const workbook = XLSX.utils.book_new();

  // Convert JSON to worksheet
  const worksheet = XLSX.utils.json_to_sheet(jsonData);

  // Append worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  // Write workbook and trigger download
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

export const pageSizeOptions = [10, 20, 50, 100, 500];


export type DeviceOSType = 'Android' | 'iOS' | 'macOS' | 'Windows' | 'Other';

export function getDeviceOS(): DeviceOSType {
  const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;

  if (/android/i.test(userAgent)) {
    return 'Android';
  }

  if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
    return 'iOS';
  }

  if (/Macintosh/.test(userAgent) && 'ontouchend' in document) {
    return 'iOS'; // macOS with touch can indicate iPad via Mac
  }

  if (/Mac/.test(userAgent)) {
    return 'macOS';
  }

  if (/Win/.test(userAgent)) {
    return 'Windows';
  }

  return 'Other';
}

