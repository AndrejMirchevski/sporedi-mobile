import { StyleSheet, Text } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { formatDate } from '@/lib/format';
import { colors, typography } from '@/theme';

type Props = {
  /** ISO date of the data, e.g. `deposit.updatedAt`. */
  iso: string;
};

/** Small grey "Ажурирано на 14.12.2026". */
export function UpdatedAt({ iso }: Props) {
  const t = useStrings();
  return (
    <Text style={styles.text}>
      {t.ui.updatedAt} {formatDate(iso)}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { ...typography.caption, color: colors.textMuted },
});
