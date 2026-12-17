import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { DetailRow } from '@/ui/DetailRow';
import { Screen } from '@/ui/Screen';

/** What the app is, where the data comes from, the data disclaimer and the app version. */
export function AboutScreen() {
  const t = useStrings();
  return (
    <Screen title={t.more.aboutTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        <Card>
          <View style={styles.block}>
            <Text style={styles.text}>{t.more.aboutText}</Text>
            <Text style={styles.text}>{t.more.aboutUpdates}</Text>
          </View>
        </Card>
        <Card>
          <View style={styles.block}>
            <Text style={styles.title}>{t.disclaimer.title}</Text>
            <Text style={styles.text}>{t.disclaimer.text}</Text>
          </View>
        </Card>
        <Card>
          <DetailRow label={t.more.version} value={Constants.expoConfig?.version ?? t.format.empty} />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Screen's scroll content already pads the page.
  list: { gap: spacing.md },
  block: { gap: spacing.sm },
  title: { ...typography.subtitle, color: colors.primaryDark },
  text: { ...typography.body, color: colors.text },
});
