const pdf = require('pdf-parse');
import * as XLSX from 'xlsx';

export const parsePDF = async (buffer: Buffer): Promise<string> => {
    try {
        const data = await pdf(buffer);
        return data.text;
    } catch (error) {
        console.error('Error parsing PDF:', error);
        throw new Error('Failed to parse PDF');
    }
};

export const parseExcel = (buffer: Buffer): Promise<string> => {
    try {
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        return Promise.resolve(XLSX.utils.sheet_to_csv(sheet));
    } catch (error) {
        console.error('Error parsing Excel:', error);
        throw new Error('Failed to parse Excel');
    }
};
