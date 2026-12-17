import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { savePrefs } from '@/store/preferences';
import { colors, radius, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { PressableScale } from '@/ui/PressableScale';
import { Screen } from '@/ui/Screen';

const ICON_SIZE = 24;
const BADGE_SIZE = 44;

/** Closes the tutorial and remembers that it was seen, so it does not open again on launch. */
function close() {
  void savePrefs({ tutorialSeen: true });
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Five numbered steps on how to use the app. Opened once on first launch and from the More tab. */
export function TutorialScreen() {
  return (
    <Screen
      title={mk.more.tutorialTitle}
      scroll
      footer={
        <View style={styles.footer}>
          <Button label={mk.more.tutorialDone} onPress={close} />
          <PressableScale onPress={close} accessibilityRole="button" style={styles.skip}>
            <Text style={styles.skipText}>{mk.more.tutorialSkip}</Text>
          </PressableScale>
        </View>
      }
    >
      <View style={styles.list}>
        {mk.more.tutorialSteps.map((step, index) => (
          <Card key={step.title}>
            <View style={styles.step}>
              <View style={styles.badge}>
                <Ionicons name={step.icon} size={ICON_SIZE} color={colors.onPrimary} />
              </View>
              <View style={styles.texts}>
                <Text style={styles.title}>{`${index + 1}. ${step.title}`}</Text>
                <Text style={styles.text}>{step.text}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: spacing.xs },
  title: { ...typography.subtitle, color: colors.primaryDark },
  text: { ...typography.body, color: colors.text },
  footer: { gap: spacing.sm },
  skip: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  skipText: { ...typography.body, color: colors.link, fontWeight: '600' },
});
