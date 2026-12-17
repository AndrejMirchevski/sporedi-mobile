import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import type { ExportAction, ExportFormat } from '@/lib/export/types';
import { borderWidth, colors, radius, spacing, typography } from '@/theme';

import { PressableScale } from './PressableScale';
import { Sheet } from './Sheet';

type Props = {
  /** Called with the format and the action (share or save) the user picked in the sheet. */
  onExport: (format: ExportFormat, action: ExportAction) => void;
  /** A file is being made: shows a spinner and ignores taps. */
  loading?: boolean;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ICON_SIZE = 20;
const FORMAT_ICON_SIZE = 24;
const MIN_TOUCH = 44;

/** "Извези" button; a tap opens a small sheet to choose PDF or Excel (CSV). Does no export itself. */
export function ExportButton({ onExport, loading = false }: Props) {
  const t = useStrings();
  const [open, setOpen] = useState(false);

  const choose = (format: ExportFormat, action: ExportAction) => {
    setOpen(false);
    onExport(format, action);
  };

  const options: { format: ExportFormat; title: string; hint: string; icon: IconName }[] = [
    { format: 'pdf', title: t.exportData.pdf, hint: t.exportData.pdfHint, icon: 'document-text-outline' },
    { format: 'csv', title: t.exportData.csv, hint: t.exportData.csvHint, icon: 'grid-outline' },
  ];

  return (
    <>
      <PressableScale
        onPress={() => setOpen(true)}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel={loading ? t.exportData.preparing : t.exportData.button}
        accessibilityState={{ busy: loading }}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Ionicons name="download-outline" size={ICON_SIZE} color={colors.primary} />
        )}
        <Text style={styles.buttonLabel}>{loading ? t.exportData.preparing : t.exportData.button}</Text>
      </PressableScale>

      <Sheet visible={open} onClose={() => setOpen(false)} title={t.exportData.sheetTitle}>
        {options.map((option, index) => (
          <View key={option.format} style={[styles.option, index > 0 && styles.optionDivider]}>
            <View style={styles.optionHead}>
              <Ionicons name={option.icon} size={FORMAT_ICON_SIZE} color={colors.primary} />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionHint}>{option.hint}</Text>
              </View>
            </View>
            <View style={styles.actions}>
              <ActionButton
                label={t.exportData.share}
                icon="share-social-outline"
                accessibilityLabel={`${option.title}: ${t.exportData.share}`}
                onPress={() => choose(option.format, 'share')}
              />
              <ActionButton
                label={t.exportData.save}
                icon="download-outline"
                accessibilityLabel={`${option.title}: ${t.exportData.save}`}
                onPress={() => choose(option.format, 'save')}
              />
            </View>
          </View>
        ))}
      </Sheet>
    </>
  );
}

type ActionProps = { label: string; icon: IconName; accessibilityLabel: string; onPress: () => void };

/** One of the two buttons under a format in the sheet. */
function ActionButton({ label, icon, accessibilityLabel, onPress }: ActionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
    >
      <Ionicons name={icon} size={ICON_SIZE} color={colors.primary} />
      <Text style={styles.actionLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth,
    borderColor: colors.border,
  },
  buttonLabel: { ...typography.bodyStrong, color: colors.primary },
  option: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  optionDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  optionHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  optionText: { flex: 1 },
  optionTitle: { ...typography.bodyStrong, color: colors.text },
  optionHint: { ...typography.caption, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: {
    flex: 1,
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  actionPressed: { backgroundColor: colors.selectedBg },
  actionLabel: { ...typography.bodyStrong, color: colors.primary, flexShrink: 1, textAlign: 'center' },
});
