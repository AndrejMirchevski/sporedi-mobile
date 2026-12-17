/** One table cell. `number` is the raw value of a numeric column, which the CSV writes as a plain number. */
export type ExportCell = {
  /** What the PDF shows, e.g. "3,10%" or "60.000,00 ден.". */
  text: string;
  /** Numeric columns only: the plain value for the CSV. `null` = unknown (empty CSV cell). */
  number?: number | null;
  /** Fixed number of decimals in the CSV (rates: 2 → "3.10"). Without it a whole number has none ("50000"). */
  decimals?: number;
};

/** One column. The PDF and the CSV share the table, but a column can be made for one of them only. */
export type ExportColumn = {
  header: string;
  /** Header in the CSV when it differs from the PDF's, e.g. "Рок (месеци)" for a column of plain numbers. */
  csvHeader?: string;
  /** Not printed in the PDF (it would only repeat what another column already says). */
  csvOnly?: boolean;
};

export type ExportTable = {
  columns: ExportColumn[];
  /** Each row has one cell per column, in the same order. */
  rows: ExportCell[][];
};

export type ExportKind = 'deposits' | 'loans' | 'compare';

export type ExportFormat = 'pdf' | 'csv';

/** `share` opens the share sheet; `save` writes the file to a folder the user picks (Android). */
export type ExportAction = 'share' | 'save';
