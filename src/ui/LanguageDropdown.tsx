import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LANGUAGES, type Language } from '@/i18n';
import { useLanguage, useStrings } from '@/i18n/LanguageProvider';
import { borderWidth, colors, radius, shadows, spacing, typography } from '@/theme';

import { PressableScale } from './PressableScale';

const FLAGS: Record<Language, string> = { mk: '🇲🇰', en: '🇬🇧', sq: '🇦🇱' };
const MIN_TOUCH = 44;
const MENU_TOP = MIN_TOUCH + spacing.xs;

/**
 * A small flag at the top right of every page. Tapping it opens a dropdown with the three languages
 * (Macedonian, English, Albanian); the choice switches the whole app and is saved.
 * Place it as the last child of a screen's root view, so it floats over the header and the content.
 */
export function LanguageDropdown() {
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);

  const choose = (next: Language) => {
    setLanguage(next);
    setOpen(false);
  };

  return (
    <>
      {open ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setOpen(false)}
          accessibilityRole="button"
          accessibilityLabel={t.ui.close}
        />
      ) : null}
      <View style={[styles.anchor, { top: insets.top + spacing.xs }]} pointerEvents="box-none">
        <PressableScale
          onPress={() => setOpen((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={t.ui.language}
          accessibilityState={{ expanded: open }}
          style={styles.button}
        >
          <Text style={styles.flag}>{FLAGS[language]}</Text>
        </PressableScale>
        {open ? (
          <View style={[styles.menu, { top: MENU_TOP }]} accessibilityRole="menu">
            {LANGUAGES.map((option) => (
              <Pressable
                key={option.id}
                onPress={() => choose(option.id)}
                accessibilityRole="menuitem"
                accessibilityLabel={option.name}
                accessibilityState={{ selected: option.id === language }}
                style={({ pressed }) => [
                  styles.option,
                  option.id === language && styles.optionSelected,
                  pressed && styles.optionPressed,
                ]}
              >
                <Text style={styles.flag}>{FLAGS[option.id]}</Text>
                <Text style={styles.name}>{option.name}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', right: spacing.sm, zIndex: 10, alignItems: 'flex-end' },
  button: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  flag: { ...typography.title },
  menu: {
    position: 'absolute',
    right: 0,
    minWidth: 180,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: borderWidth,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.floating,
  },
  option: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  optionSelected: { backgroundColor: colors.selectedBg },
  optionPressed: { backgroundColor: colors.primarySoft },
  name: { ...typography.bodyStrong, color: colors.text },
});
