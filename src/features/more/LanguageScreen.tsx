import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { LANGUAGES } from '@/i18n';
import { useLanguage, useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

/**
 * Picks the UI language (Macedonian, English, Albanian). The whole app switches at once and the choice
 * is saved. Each name is written in its own language; data from the banks stays in Macedonian.
 */
export function LanguageScreen() {
  const t = useStrings();
  const { language, setLanguage } = useLanguage();

  return (
    <Screen title={t.more.languageTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        {LANGUAGES.map((option) => (
          <Card
            key={option.id}
            selected={option.id === language}
            onPress={() => setLanguage(option.id)}
            accessibilityLabel={option.name}
          >
            <Text style={styles.name}>{option.name}</Text>
          </Card>
        ))}
        <Text style={styles.note}>{t.more.languageNote}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Screen's scroll content already pads the page.
  list: { gap: spacing.md },
  name: { ...typography.subtitle, color: colors.primaryDark },
  note: { ...typography.body, color: colors.textMuted },
});
