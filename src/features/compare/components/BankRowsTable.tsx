import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';
import { BankAvatar } from '@/ui/BankAvatar';
import { PressableScale } from '@/ui/PressableScale';

import type { SortDir } from './byBank';
import type { CompareColumn } from './CompareTable';
import type { CompareRow } from './compareRows';

type Props = {
  columns: CompareColumn[];
  /** Column indexes in the order the banks are shown. */
  order: number[];
  rows: CompareRow[];
  showNames: boolean;
  onOpen: (id: string) => void;
  sort?: { index: number; dir: SortDir; onSort: (index: number) => void };
};

const MIN_HEIGHT = 44;
const AVATAR_SIZE = 28;
/** The named bank column is this much wider than a value column; the name goes under the logo so it can wrap. */
const BANK_FLEX = 1.3;
/** Long values ("1.500.000,00 ден.") shrink this much on a narrow phone before they wrap mid-number. */
const MIN_FONT_SCALE = 0.8;
/** Width of the bank column when only the logo is shown. */
const BANK_ICON_WIDTH = 48;
const ICON_SIZE = 16;

/** Banks as rows, one value column per compare row. Fits a phone for a few value columns and any number of banks. */
export function BankRowsTable({ columns, order, rows, showNames, onOpen, sort }: Props) {
  const t = useStrings();
  const bankStyle = showNames ? styles.bankNamed : styles.bankIcon;

  return (
    <View style={styles.table}>
      <View style={[styles.row, styles.header]}>
        <View style={[styles.cell, bankStyle]}>
          <Text style={styles.headerText} numberOfLines={1}>
            {showNames ? t.compare.bank : ''}
          </Text>
        </View>
        {rows.map((row, r) => {
          const active = sort?.index === r;
          const labelText = (
            <Text
              style={[styles.headerText, active && styles.headerActive]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={MIN_FONT_SCALE}
            >
              {row.label}
            </Text>
          );
          if (!sort) {
            return (
              <View key={row.label} style={[styles.cell, styles.value]}>
                {labelText}
              </View>
            );
          }
          const state = active ? `, ${sort.dir === 'asc' ? t.compare.sortedAsc : t.compare.sortedDesc}` : '';
          return (
            <PressableScale
              key={row.label}
              onPress={() => sort.onSort(r)}
              accessibilityRole="button"
              accessibilityLabel={`${t.compare.sortBy(row.label)}${state}`}
              accessibilityState={{ selected: active }}
              style={[styles.cell, styles.value, styles.headerButton]}
            >
              {labelText}
              {active ? (
                <Ionicons name={sort.dir === 'asc' ? 'arrow-up' : 'arrow-down'} size={ICON_SIZE} color={colors.primary} />
              ) : null}
            </PressableScale>
          );
        })}
      </View>
      {order.map((c, position) => {
        const column = columns[c];
        return (
          <View key={column.id} style={[styles.row, position > 0 && styles.separator]}>
            <PressableScale
              onPress={() => onOpen(column.id)}
              accessibilityRole="button"
              accessibilityLabel={column.bankName}
              style={[styles.cell, styles.bankButton, bankStyle]}
            >
              <BankAvatar name={column.bankName} size={AVATAR_SIZE} logoUri={column.logoUri} />
              {showNames ? (
                <Text style={styles.bankName} numberOfLines={2}>
                  {column.bankName}
                </Text>
              ) : null}
            </PressableScale>
            {rows.map((row) => {
              const cell = row.cells[c];
              const sub = cell.sub ? `, ${cell.sub}` : '';
              const best = cell.best ? `, ${t.compare.best}` : '';
              return (
                <View
                  key={row.label}
                  style={[styles.cell, styles.value, cell.best && styles.bestCell]}
                  accessible
                  accessibilityLabel={`${row.label}: ${cell.text}${sub}${best}`}
                >
                  {cell.best ? <Ionicons name="ribbon-outline" size={ICON_SIZE} color={colors.accentDark} /> : null}
                  <Text
                    style={[row.main ? styles.mainValue : styles.plainValue, cell.best && styles.bestText]}
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    minimumFontScale={MIN_FONT_SCALE}
                  >
                    {cell.text}
                  </Text>
                  {cell.sub ? (
                    <Text style={styles.sub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={MIN_FONT_SCALE}>
                      {cell.sub}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  header: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  separator: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  cell: { minHeight: MIN_HEIGHT, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, justifyContent: 'center' },
  bankNamed: { flex: BANK_FLEX },
  bankIcon: { width: BANK_ICON_WIDTH },
  value: { flex: 1, paddingHorizontal: spacing.xs },
  bankButton: { alignItems: 'flex-start', gap: spacing.xs },
  headerButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  headerText: { ...typography.overline, color: colors.textMuted, flexShrink: 1 },
  headerActive: { color: colors.primary },
  bankName: { ...typography.captionStrong, color: colors.text, flexShrink: 1 },
  mainValue: { ...typography.value, color: colors.text },
  plainValue: { ...typography.body, color: colors.text },
  sub: { ...typography.caption, color: colors.textMuted },
  bestCell: { backgroundColor: colors.accentSoft },
  bestText: { color: colors.accentDark },
});
