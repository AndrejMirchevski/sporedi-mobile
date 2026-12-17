import type { Deposit, Loan } from '@/domain/types';
import { depositTable, latestUpdatedAt, loanTable } from '@/lib/export/offerTables';
import type { ExportAction, ExportFormat } from '@/lib/export/types';

import { useExportRunner } from './useExportRunner';

/** The offers picked for comparison; they are all deposits or all loans. */
export type CompareExportSelection =
  | { kind: 'deposit'; offers: readonly Deposit[] }
  | { kind: 'loan'; offers: readonly Loan[] };

/** Export of the compared offers, one row per offer. `run(format)` makes the file and opens the share sheet. */
export function useCompareExport(selection: CompareExportSelection) {
  const runner = useExportRunner();

  const run = (format: ExportFormat, action: ExportAction) => {
    void runner.run({
      kind: 'compare',
      format,
      table: selection.kind === 'deposit' ? depositTable(selection.offers) : loanTable(selection.offers),
      updatedAt: latestUpdatedAt(selection.offers),
      filters: '',
      action,
    });
  };

  return { exporting: runner.exporting, run };
}
