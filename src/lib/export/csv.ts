import type { ExportCell, ExportTable } from './types';

/** Byte order mark: tells Excel the file is UTF-8, so Cyrillic is not garbled. */
export const CSV_BOM = '\uFEFF';

const SEPARATOR = ',';
const LINE_END = '\r\n';
/** A text cell starting with one of these would be run as a formula by Excel and Sheets. */
const FORMULA_START = /^[=+\-@]/;
/** Decimals kept in a number that has no fixed precision (amounts): 1234.5 stays "1234.5", 50000 is "50000". */
const FREE_DECIMALS = 2;

/** A plain number with a decimal point and no thousands separator, so spreadsheets read it as a number. */
export function csvNumber(value: number, decimals?: number): string {
  return decimals === undefined ? String(Number(value.toFixed(FREE_DECIMALS))) : value.toFixed(decimals);
}

function quote(field: string): string {
  return /[,"\r\n]/.test(field) ? `"${field.replace(/"/g, '""')}"` : field;
}

function csvField(cell: ExportCell): string {
  if (cell.number !== undefined) {
    return cell.number === null || !Number.isFinite(cell.number) ? '' : csvNumber(cell.number, cell.decimals);
  }
  return quote(FORMULA_START.test(cell.text) ? `'${cell.text}` : cell.text);
}

/** The CSV file content: BOM, header row, then one line per row, `,` separated, `.` as the decimal point. */
export function toCsv({ columns, rows }: ExportTable): string {
  const lines = [columns.map((column) => quote(column.csvHeader ?? column.header)).join(SEPARATOR)];
  for (const row of rows) lines.push(row.map(csvField).join(SEPARATOR));
  return CSV_BOM + lines.join(LINE_END) + LINE_END;
}
