import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';

import { BankRowsTable } from './BankRowsTable';
import { defaultSort, sortOrder, splitRows, type SortDir } from './byBank';
import type { CompareColumn } from './CompareTable';
import type { CompareRow } from './compareRows';

type Props = {
  columns: CompareColumn[];
  rows: CompareRow[];
  onOpen: (id: string) => void;
};

/**
 * The "by bank" compare view: banks are rows, so any number of offers fits without sideways scrolling.
 * Key numbers come first and can be sorted; the same sort order is used for the tables below.
 */
export function CompareByBank({ columns, rows, onOpen }: Props) {
  const t = useStrings();
  const { main, same, conditions } = splitRows(rows);
  const [sort, setSort] = useState<{ index: number; dir: SortDir } | null>(() => defaultSort(main));
  const order = sortOrder(sort ? main[sort.index] : undefined, sort?.dir ?? 'asc', columns.length);

  function onSort(index: number) {
    setSort((current) =>
      current?.index === index
        ? { index, dir: current.dir === 'asc' ? 'desc' : 'asc' }
        : { index, dir: main[index]?.sortFirst ?? 'asc' },
    );
  }

  return (
    <View style={styles.container}>
      {main.length > 0 ? (
        <>
          <Text style={styles.title} accessibilityRole="header">
            {t.compare.keyFacts}
          </Text>
          <BankRowsTable
            columns={columns}
            order={order}
            rows={main}
            showNames
            onOpen={onOpen}
            sort={sort ? { index: sort.index, dir: sort.dir, onSort } : undefined}
          />
          <Text style={styles.hint}>{t.compare.sortHint}</Text>
        </>
      ) : null}
      {same.length > 0 ? (
        <Text style={styles.same}>
          <Text style={styles.sameLabel}>{`${t.compare.sameForAll}:`}</Text>
          {` ${same.map((item) => `${item.label} ${item.text}`).join(', ')}`}
        </Text>
      ) : null}
      {conditions.length > 0 ? (
        <>
          <Text style={styles.title} accessibilityRole="header">
            {t.compare.conditions}
          </Text>
          {conditions.map((group) => (
            <BankRowsTable
              key={group.map((row) => row.label).join('|')}
              columns={columns}
              order={order}
              rows={group}
              showNames={false}
              onOpen={onOpen}
            />
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  title: { ...typography.subtitle, color: colors.text },
  hint: { ...typography.caption, color: colors.textMuted },
  same: { ...typography.body, color: colors.textMuted },
  sameLabel: { ...typography.bodyStrong },
});
