import type { Strings } from '@/i18n';
import type { FilterEntry } from '@/lib/export/filterSummary';
import { formatTerm } from '@/lib/format';

/** The term filter: a "from – to" range when one is set (it replaces the exact term), else the exact term. */
export function termEntries(
  t: Strings,
  termMonths: number | undefined,
  range: { termMin?: number; termMax?: number },
): FilterEntry[] {
  if (range.termMin === undefined && range.termMax === undefined) {
    return [{ label: t.filters.term, value: termMonths === undefined ? t.ui.all : formatTerm(termMonths) }];
  }
  const entries: FilterEntry[] = [];
  if (range.termMin !== undefined) entries.push({ label: t.filters.advanced.termFrom, value: formatTerm(range.termMin) });
  if (range.termMax !== undefined) entries.push({ label: t.filters.advanced.termTo, value: formatTerm(range.termMax) });
  return entries;
}
