import { colors } from '@/theme/colors';

import type { ExportTable } from './types';

export type ExportDocument = ExportTable & {
  /** Language code for the `lang` attribute, e.g. "mk". */
  lang: string;
  title: string;
  /** Ready text, e.g. "Ажурирано на 14.12.2026 · Понуди: 12". */
  meta: string;
  /** Ready text of the active filters; empty = no line. */
  filterLine: string;
  disclaimer: string;
};

/** With many columns the font gets a little smaller so the table still fits an A4 portrait page. */
const WIDE_TABLE_COLUMNS = 8;
const FONT_PX = 10;
const WIDE_FONT_PX = 9;

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

function styles(fontPx: number): string {
  return `
    @page { margin: 12mm 10mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: sans-serif; font-size: ${fontPx}px; color: ${colors.text}; }
    .head { background: ${colors.primary}; color: ${colors.onPrimary}; padding: 14px 16px; border-bottom: 4px solid ${colors.accent}; }
    h1 { margin: 0 0 4px; font-size: 20px; }
    .meta { font-size: 11px; }
    .filters { margin: 10px 0; font-size: 11px; color: ${colors.textMuted}; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
    th { background: ${colors.primary}; color: ${colors.onPrimary}; text-align: left; padding: 6px 5px; }
    td { padding: 6px 5px; border-bottom: 1px solid ${colors.border}; vertical-align: top; }
    tbody tr:nth-child(even) td { background: ${colors.background}; }
    .num { text-align: right; white-space: nowrap; }
    .note { margin-top: 16px; font-size: 9px; color: ${colors.textMuted}; }`;
}

/** The PDF page as an HTML string: navy and gold header, one table, the NBRM data disclaimer at the end. */
export function toHtml(doc: ExportDocument): string {
  // Columns made for the CSV only are left out.
  const shown = doc.columns.map((column) => !column.csvOnly);
  const fontPx = shown.filter(Boolean).length > WIDE_TABLE_COLUMNS ? WIDE_FONT_PX : FONT_PX;
  const head = doc.columns
    .filter((column) => !column.csvOnly)
    .map((column) => `<th>${escapeHtml(column.header)}</th>`)
    .join('');
  const body = doc.rows
    .map((row) => {
      const cells = row
        .filter((_, index) => shown[index])
        .map((cell) => `<td${cell.number !== undefined ? ' class="num"' : ''}>${escapeHtml(cell.text)}</td>`)
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  const filters = doc.filterLine ? `<div class="filters">${escapeHtml(doc.filterLine)}</div>` : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(doc.lang)}">
<head><meta charset="utf-8"><style>${styles(fontPx)}</style></head>
<body>
  <div class="head"><h1>${escapeHtml(doc.title)}</h1><div class="meta">${escapeHtml(doc.meta)}</div></div>
  ${filters}
  <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
  <div class="note">${escapeHtml(doc.disclaimer)}</div>
</body>
</html>`;
}
