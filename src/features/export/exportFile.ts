import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';

import type { Language } from '@/i18n';
import { getStrings } from '@/i18n';
import { toCsv } from '@/lib/export/csv';
import { exportFileName } from '@/lib/export/fileName';
import { toHtml } from '@/lib/export/html';
import type { ExportAction, ExportFormat, ExportKind, ExportTable } from '@/lib/export/types';
import { formatDate } from '@/lib/format';

/** What to export: the table the user sees plus the facts printed above it. */
export type ExportRequest = {
  kind: ExportKind;
  format: ExportFormat;
  /** Share it (the share sheet) or save it to a folder the user picks. */
  action: ExportAction;
  table: ExportTable;
  /** Newest data date (ISO) among the exported offers. */
  updatedAt: string | null;
  /** Active filters as ready text ("Валута: MKD · Рок: 12 месеци"); empty = no filter line. */
  filters: string;
};

/** A file in the app's cache folder, with what sharing and saving need to know about it. */
export type ExportedFile = { uri: string; name: string; mimeType: string; uti: string };

/** A4 in points (72 per inch); `expo-print` takes the page size in these units. */
const A4_WIDTH = 595;
const A4_HEIGHT = 842;
/** iOS ignores the CSS `@page` margin, so it gets the same margin here (about 10 mm). */
const IOS_MARGIN = 28;

const MIME = { pdf: 'application/pdf', csv: 'text/csv' } as const;
const UTI = { pdf: 'com.adobe.pdf', csv: 'public.comma-separated-values-text' } as const;

/**
 * Both formats end up as a file with our own name directly in the cache folder, which is where the share
 * sheet is allowed to read from. An export made earlier the same day has the same name, so it goes first.
 */
function cacheFile(name: string): File {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  return file;
}

async function createPdf(request: ExportRequest, language: Language, name: string): Promise<File> {
  const t = getStrings();
  const updated = request.updatedAt ? `${t.ui.updatedAt} ${formatDate(request.updatedAt)} · ` : '';
  const html = toHtml({
    ...request.table,
    lang: language,
    title: t.exportData.titles[request.kind],
    meta: `${updated}${t.exportData.offers(request.table.rows.length)}`,
    filterLine: request.filters ? `${t.exportData.filters}: ${request.filters}` : '',
    disclaimer: t.disclaimer.text,
  });
  const margins = { top: IOS_MARGIN, bottom: IOS_MARGIN, left: IOS_MARGIN, right: IOS_MARGIN };
  // The printed file is outside the folder the app may read, so the PDF also comes back as base64 and
  // is written to our own file. The printed file is never read; deleting it is just tidying up.
  const { uri, base64 } = await Print.printToFileAsync({ html, base64: true, width: A4_WIDTH, height: A4_HEIGHT, margins });
  if (!base64) throw new Error('The PDF has no content');
  const file = cacheFile(name);
  await file.write(base64, { encoding: 'base64' });
  try {
    new File(uri).delete();
  } catch {
    // Only a leftover temporary file: the system empties the cache folder anyway.
  }
  return file;
}

async function createCsv(request: ExportRequest, name: string): Promise<File> {
  const file = cacheFile(name);
  await file.write(toCsv(request.table));
  return file;
}

/** Writes the PDF or CSV of the request into the cache folder and returns it, ready to share or save. */
export async function createExportFile(request: ExportRequest, language: Language): Promise<ExportedFile> {
  const name = exportFileName(request.kind, request.format, new Date());
  const file = request.format === 'pdf' ? await createPdf(request, language, name) : await createCsv(request, name);
  return { uri: file.uri, name, mimeType: MIME[request.format], uti: UTI[request.format] };
}

/** The folder picker reports "cancelled" as an error; this tells it apart from a real failure. */
function isCancelled(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const { code, message } = error as { code?: unknown; message?: unknown };
  return /cancel/i.test(`${String(code)} ${String(message)}`);
}

/**
 * Android: asks the user for a folder (every time, nothing is remembered) and copies the file there.
 * Returns false when the user closes the folder picker without choosing.
 */
export async function saveToFolder(file: ExportedFile): Promise<boolean> {
  let folder: Directory;
  try {
    folder = await Directory.pickDirectoryAsync();
  } catch (error) {
    if (isCancelled(error)) return false;
    throw error;
  }
  const saved = folder.createFile(file.name, file.mimeType);
  await saved.write(await new File(file.uri).bytes());
  return true;
}
