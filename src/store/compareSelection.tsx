import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import type { Deposit, Loan } from '@/domain/types';
import { getStrings } from '@/i18n';

export const MAX_COMPARE_ITEMS = 3;

export type CompareKind = 'deposit' | 'loan';
export type CompareItem = Deposit | Loan;

export type CompareSelection = {
  /** Kind of the selected offers; null while nothing is selected. */
  kind: CompareKind | null;
  items: CompareItem[];
};

/** What a toggle did. `'switch-kind'` = nothing changed yet, the user must confirm a new comparison. */
export type ToggleOutcome = 'added' | 'removed' | 'full' | 'switch-kind';

export type ToggleResult = ToggleOutcome | 'cancelled';

const EMPTY: CompareSelection = { kind: null, items: [] };

/** Pure selection rules: remove if selected, add up to 3, never mix deposits and loans. */
export function applyToggle(
  selection: CompareSelection,
  item: CompareItem,
  kind: CompareKind,
): { selection: CompareSelection; outcome: ToggleOutcome } {
  if (selection.kind !== null && selection.kind !== kind) {
    return { selection, outcome: 'switch-kind' };
  }
  if (selection.items.some((it) => it.id === item.id)) {
    const items = selection.items.filter((it) => it.id !== item.id);
    return { selection: items.length === 0 ? EMPTY : { kind, items }, outcome: 'removed' };
  }
  if (selection.items.length >= MAX_COMPARE_ITEMS) {
    return { selection, outcome: 'full' };
  }
  return { selection: { kind, items: [...selection.items, item] }, outcome: 'added' };
}

type CompareContextValue = {
  kind: CompareKind | null;
  items: CompareItem[];
  count: number;
  isFull: boolean;
  /** Adds or removes the offer. Asks first when its kind differs from the current selection. */
  toggle: (item: CompareItem, kind: CompareKind) => Promise<ToggleResult>;
  isSelected: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

function confirmNewComparison(): Promise<boolean> {
  const t = getStrings().compare;
  return new Promise((resolve) => {
    Alert.alert(
      t.newTitle,
      t.newMessage,
      [
        { text: t.cancel, style: 'cancel', onPress: () => resolve(false) },
        { text: t.newConfirm, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<CompareSelection>(EMPTY);

  const toggle = useCallback(
    async (item: CompareItem, kind: CompareKind): Promise<ToggleResult> => {
      const result = applyToggle(selection, item, kind);
      if (result.outcome !== 'switch-kind') {
        setSelection(result.selection);
        return result.outcome;
      }
      if (!(await confirmNewComparison())) return 'cancelled';
      setSelection({ kind, items: [item] });
      return 'added';
    },
    [selection],
  );

  const value = useMemo<CompareContextValue>(
    () => ({
      kind: selection.kind,
      items: selection.items,
      count: selection.items.length,
      isFull: selection.items.length >= MAX_COMPARE_ITEMS,
      toggle,
      isSelected: (id) => selection.items.some((it) => it.id === id),
      remove: (id) =>
        setSelection((prev) => {
          const items = prev.items.filter((it) => it.id !== id);
          return items.length === 0 ? EMPTY : { kind: prev.kind, items };
        }),
      clear: () => setSelection(EMPTY),
    }),
    [selection, toggle],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompareSelection(): CompareContextValue {
  const value = useContext(CompareContext);
  if (!value) throw new Error('useCompareSelection must be used inside CompareProvider');
  return value;
}
