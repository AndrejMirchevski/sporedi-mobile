import { useCurrencies, useRateTypes } from '@/api/queries';
import type { Deposit, DepositFilters } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import type { DepositAdvancedFilters } from '@/lib/advancedFilters';
import { filterSummary, type FilterEntry } from '@/lib/export/filterSummary';
import { depositTable, latestUpdatedAt } from '@/lib/export/offerTables';
import type { ExportAction, ExportFormat } from '@/lib/export/types';
import { formatMoney, formatPercent } from '@/lib/format';

import { termEntries } from './termEntries';
import { useExportRunner } from './useExportRunner';

/**
 * Export of the deposit list as the user sees it: pass the filtered and sorted `deposits` and the
 * filters that produced them. `run(format)` makes the file and opens the share sheet.
 */
export function useDepositExport(
  deposits: readonly Deposit[],
  filters: DepositFilters,
  advanced: DepositAdvancedFilters,
) {
  const t = useStrings();
  const currencies = useCurrencies().data ?? [];
  const rateTypes = useRateTypes().data ?? [];
  const runner = useExportRunner();

  const run = (format: ExportFormat, action: ExportAction) => {
    const currencyCode = currencies.find((c) => c.id === filters.currencyId)?.code;
    const entries: FilterEntry[] = [
      { label: t.filters.currency, value: currencyCode ?? t.ui.all },
      ...termEntries(t, filters.termMonths, advanced),
      { label: t.filters.rateType, value: rateTypes.find((r) => r.id === filters.rateTypeId)?.name ?? t.ui.all },
    ];
    if (filters.bankIds?.length) entries.push({ label: t.filters.bank, value: t.filters.myBanks });
    if (advanced.minRate !== undefined) {
      entries.push({ label: t.filters.advanced.minRate, value: formatPercent(advanced.minRate) });
    }
    if (advanced.myAmount !== undefined) {
      entries.push({ label: t.filters.advanced.myAmount, value: formatMoney(advanced.myAmount, currencyCode ?? 'MKD') });
    }
    void runner.run({
      kind: 'deposits',
      format,
      table: depositTable(deposits),
      updatedAt: latestUpdatedAt(deposits),
      filters: filterSummary(entries),
      action,
    });
  };

  return { exporting: runner.exporting, run };
}
