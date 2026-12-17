import type { ExportFormat, ExportKind } from './types';

/** Latin names in the file name: some phones and mail apps still mishandle Cyrillic file names. */
const KIND_SLUG: Record<ExportKind, string> = {
  deposits: 'depoziti',
  loans: 'krediti',
  compare: 'sporedba',
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Local calendar day as "2026-12-17". */
export function isoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** `exportFileName('deposits', 'csv', new Date())` → "sporedi-depoziti-2026-12-17.csv". */
export function exportFileName(kind: ExportKind, format: ExportFormat, date: Date): string {
  return `sporedi-${KIND_SLUG[kind]}-${isoDay(date)}.${format}`;
}
