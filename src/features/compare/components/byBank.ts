import type { CompareRow } from './compareRows';

export type SortDir = 'asc' | 'desc';

/** Most value columns in one conditions table, so each fits a phone without scrolling. */
const MAX_CONDITION_COLUMNS = 3;

/**
 * Splits compare rows for the "by bank" view: key numbers, facts that are the same for every offer
 * (shown once as text), and the remaining rows in groups small enough for one table each.
 */
export function splitRows(rows: readonly CompareRow[]): {
  main: CompareRow[];
  same: { label: string; text: string }[];
  conditions: CompareRow[][];
} {
  const main: CompareRow[] = [];
  const same: { label: string; text: string }[] = [];
  const others: CompareRow[] = [];
  for (const row of rows) {
    if (row.main) {
      main.push(row);
    } else if (row.cells.length >= 2 && row.cells.every((cell) => cell.text === row.cells[0].text)) {
      same.push({ label: row.label, text: row.cells[0].text });
    } else {
      others.push(row);
    }
  }
  // As few tables as the column limit allows, filled evenly: 4 rows → 2 + 2, not 3 + 1.
  const conditions: CompareRow[][] = [];
  let start = 0;
  for (let left = Math.ceil(others.length / MAX_CONDITION_COLUMNS); left > 0; left -= 1) {
    const size = Math.ceil((others.length - start) / left);
    conditions.push(others.slice(start, start + size));
    start += size;
  }
  return { main, same, conditions };
}

/** Bank (column) indexes ordered by the row's cell values. Unknown values come last; ties keep their order. */
export function sortOrder(row: CompareRow | undefined, dir: SortDir, count: number): number[] {
  const indexes = Array.from({ length: count }, (_, index) => index);
  if (!row) return indexes;
  const sign = dir === 'asc' ? 1 : -1;
  return indexes.sort((a, b) => {
    const left = row.cells[a]?.value ?? null;
    const right = row.cells[b]?.value ?? null;
    if (left === null && right === null) return a - b;
    if (left === null) return 1;
    if (right === null) return -1;
    return sign * (left - right) || a - b;
  });
}

/** The row the view is sorted by at first: the one marked `defaultSort`, else the first main row. */
export function defaultSort(main: readonly CompareRow[]): { index: number; dir: SortDir } | null {
  if (main.length === 0) return null;
  const marked = main.findIndex((row) => row.defaultSort);
  const index = marked >= 0 ? marked : 0;
  return { index, dir: main[index].sortFirst ?? 'asc' };
}
