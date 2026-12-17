import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStrings } from '@/i18n/LanguageProvider';
import type { ExportAction, ExportFormat } from '@/lib/export/types';
import { colors, radius, spacing, typography } from '@/theme';

import { PressableScale } from './PressableScale';

type Props = {
  /** Called with the format and the action (share or save) the user picked in the sheet. */
  onExport: (format: ExportFormat, action: ExportAction) => void;
  /** A file is being made: shows a spinner and ignores taps. */
  loading?: boolean;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ICON_SIZE = 20;
const MIN_TOUCH = 44;
const GRABBER_WIDTH = 40;
const GRABBER_HEIGHT = 5;

/** "Извези" button; a tap opens a small sheet to choose PDF or Excel (CSV). Does no export itself. */
export function ExportButton({ onExport, loading = false }: Props) {
  const t = useStrings();
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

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

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable
          style={styles.backdrop}
          onPress={() => setOpen(false)}
          accessibilityRole="button"
          accessibilityLabel={t.ui.close}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.grabber} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{t.exportData.sheetTitle}</Text>
            <Pressable
              onPress={() => setOpen(false)}
              hitSlop={spacing.md}
              accessibilityRole="button"
              accessibilityLabel={t.ui.close}
            >
              <Ionicons name="close" size={ICON_SIZE} color={colors.primary} />
            </Pressable>
          </View>
          {options.map((option) => (
            <View key={option.format} style={styles.option}>
              <View style={styles.optionHead}>
                <Ionicons name={option.icon} size={ICON_SIZE + spacing.sm} color={colors.primary} />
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
        </View>
      </Modal>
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
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonLabel: { ...typography.body, fontWeight: '600', color: colors.primary },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  grabber: {
    alignSelf: 'center',
    width: GRABBER_WIDTH,
    height: GRABBER_HEIGHT,
    borderRadius: GRABBER_HEIGHT / 2,
    backgroundColor: colors.border,
    marginTop: spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sheetTitle: { ...typography.title, color: colors.primaryDark },
  option: {
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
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
  actionLabel: { ...typography.body, fontWeight: '700', color: colors.primary, flexShrink: 1, textAlign: 'center' },
  optionText: { flex: 1 },
  optionTitle: { ...typography.body, fontWeight: '700', color: colors.text },
  optionHint: { ...typography.caption, color: colors.textMuted },
});
