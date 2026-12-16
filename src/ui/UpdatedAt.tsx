import { StyleSheet, Text } from 'react-native';

import { mk } from '@/i18n/mk';
import { formatDate } from '@/lib/format';
import { colors, typography } from '@/theme';

type Props = {
  /** ISO date of the data, e.g. `deposit.updatedAt`. */
  iso: string;
};

/** Small grey "Ажурирано на 14.12.2026". */
export function UpdatedAt({ iso }: Props) {
  return (
    <Text style={styles.text}>
      {mk.ui.updatedAt} {formatDate(iso)}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { ...typography.caption, color: colors.textMuted },
});
