import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { savePrefs } from '@/store/preferences';
import { colors, spacing, typography } from '@/theme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type StepKey = keyof Strings['more']['tutorialSteps'];

const ICON_SIZE = 24;
const BADGE_SIZE = 44;

/** The steps in order, each with its icon; the texts come from the strings. */
const STEPS: readonly { key: StepKey; icon: IconName }[] = [
  { key: 'filter', icon: 'options-outline' },
  { key: 'sort', icon: 'swap-vertical-outline' },
  { key: 'open', icon: 'document-text-outline' },
  { key: 'calculate', icon: 'calculator-outline' },
  { key: 'compare', icon: 'git-compare-outline' },
];

/** Closes the tutorial and remembers that it was seen, so it does not open again on launch. */
function close() {
  void savePrefs({ tutorialSeen: true });
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/**
 * Five numbered steps on how to use the app. Opened once on first launch (`first=1`, button "Започни")
 * and any time from the More tab and Home (button "Готово").
 */
export function TutorialScreen() {
  const t = useStrings();
  const { first } = useLocalSearchParams<{ first?: string }>();

  return (
    <Screen
      title={t.more.tutorialTitle}
      scroll
      footer={<Button label={first === '1' ? t.more.tutorialStart : t.more.tutorialDone} onPress={close} />}
    >
      <View style={styles.list}>
        {STEPS.map(({ key, icon }, index) => (
          <Card key={key}>
            <View style={styles.step}>
              <View style={styles.badge}>
                <Ionicons name={icon} size={ICON_SIZE} color={colors.onPrimary} />
              </View>
              <View style={styles.texts}>
                <Text style={styles.title}>{`${index + 1}. ${t.more.tutorialSteps[key].title}`}</Text>
                <Text style={styles.text}>{t.more.tutorialSteps[key].text}</Text>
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
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: spacing.xs },
  title: { ...typography.subtitle, color: colors.primaryDark },
  text: { ...typography.body, color: colors.text },
});
