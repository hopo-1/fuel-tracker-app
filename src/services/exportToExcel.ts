import * as XLSX from 'xlsx';
import { Refill } from '../types';

export const exportRefillsToExcel = (refills: Refill[]) => {
    const worksheet = XLSX.utils.json_to_sheet(refills);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Refills');

    const excelFileName = `Fuel_Refills_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, excelFileName);
};