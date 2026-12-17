import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { DetailRow } from '@/ui/DetailRow';
import { Screen } from '@/ui/Screen';

/** What the app is, where the data comes from, the data disclaimer and the app version. */
export function AboutScreen() {
  return (
    <Screen title={mk.more.aboutTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        <Card>
          <View style={styles.block}>
            <Text style={styles.text}>{mk.more.aboutText}</Text>
            <Text style={styles.text}>{mk.more.aboutUpdates}</Text>
          </View>
        </Card>
        <Card>
          <View style={styles.block}>
            <Text style={styles.title}>{mk.disclaimer.title}</Text>
            <Text style={styles.text}>{mk.disclaimer.text}</Text>
          </View>
        </Card>
        <Card>
          <DetailRow label={mk.more.version} value={Constants.expoConfig?.version ?? mk.format.empty} />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
  block: { gap: spacing.sm },
  title: { ...typography.subtitle, color: colors.primaryDark },
  text: { ...typography.body, color: colors.text },
});
