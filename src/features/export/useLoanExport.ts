import { useCurrencies, useIncomeTypes, useLoanTypes, useRateTypes } from '@/api/queries';
import type { Loan, LoanFilters } from '@/domain/types';
import { useStrings } from '@/i18n/LanguageProvider';
import type { LoanAdvancedFilters } from '@/lib/advancedFilters';
import { filterSummary, type FilterEntry } from '@/lib/export/filterSummary';
import { latestUpdatedAt, loanTable } from '@/lib/export/offerTables';
import type { ExportAction, ExportFormat } from '@/lib/export/types';
import { formatMoney, formatPercent } from '@/lib/format';

import { termEntries } from './termEntries';
import { useExportRunner } from './useExportRunner';

/**
 * Export of the loan list as the user sees it: pass the filtered and sorted `loans`, the filters that
 * produced them and the "Обезбеден" choice. `run(format)` makes the file and opens the share sheet.
 */
export function useLoanExport(
  loans: readonly Loan[],
  filters: LoanFilters,
  secured: boolean | undefined,
  advanced: LoanAdvancedFilters,
) {
  const t = useStrings();
  const currencies = useCurrencies().data ?? [];
  const rateTypes = useRateTypes().data ?? [];
  const loanTypes = useLoanTypes().data ?? [];
  const incomeTypes = useIncomeTypes().data ?? [];
  const runner = useExportRunner();

  const run = (format: ExportFormat, action: ExportAction) => {
    const currencyCode = currencies.find((c) => c.id === filters.currencyId)?.code;
    const entries: FilterEntry[] = [
      { label: t.filters.currency, value: currencyCode ?? t.ui.all },
      ...termEntries(t, filters.termMonths, advanced),
      { label: t.filters.rateType, value: rateTypes.find((r) => r.id === filters.rateTypeId)?.name ?? t.ui.all },
      { label: t.filters.loanType, value: loanTypes.find((l) => l.id === filters.loanTypeId)?.name ?? t.ui.all },
      { label: t.filters.incomeType, value: incomeTypes.find((i) => i.id === filters.incomeTypeId)?.name ?? t.ui.all },
    ];
    if (secured !== undefined) entries.push({ label: t.filters.secured, value: secured ? t.detail.yes : t.detail.no });
    if (filters.bankIds?.length) entries.push({ label: t.filters.bank, value: t.filters.myBanks });
    if (advanced.amountNeeded !== undefined) {
      entries.push({
        label: t.filters.advanced.amountNeeded,
        value: formatMoney(advanced.amountNeeded, currencyCode ?? 'MKD'),
      });
    }
    if (advanced.maxTotalCostRate !== undefined) {
      entries.push({ label: t.filters.advanced.maxTotalCost, value: formatPercent(advanced.maxTotalCostRate) });
    }
    void runner.run({
      kind: 'loans',
      format,
      table: loanTable(loans),
      updatedAt: latestUpdatedAt(loans),
      filters: filterSummary(entries),
      action,
    });
  };

  return { exporting: runner.exporting, run };
}
