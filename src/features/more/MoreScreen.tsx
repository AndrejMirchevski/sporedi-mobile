import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';
import { ListGroup } from '@/ui/ListGroup';
import { Screen } from '@/ui/Screen';

/** The "Повеќе" tab: grouped rows that open the explanation, glossary, tutorial, rates, help, language and about screens. */
export function MoreScreen() {
  const t = useStrings();
  return (
    <Screen title={t.more.title} scroll>
      <View style={styles.section}>
        <Text style={styles.heading} accessibilityRole="header">
          {t.more.learnSection}
        </Text>
        <ListGroup
          items={[
            { icon: 'help-circle-outline', label: t.more.whatIsTitle, onPress: () => router.push('/more/what-is') },
            { icon: 'book-outline', label: t.more.glossaryTitle, onPress: () => router.push('/more/glossary') },
            { icon: 'footsteps-outline', label: t.more.tutorialTitle, onPress: () => router.push('/more/tutorial') },
            { icon: 'chatbubbles-outline', label: t.more.helpRow, onPress: () => router.push('/help') },
          ]}
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.heading} accessibilityRole="header">
          {t.more.toolsSection}
        </Text>
        <ListGroup
          items={[
            { icon: 'swap-horizontal-outline', label: t.more.exchangeRow, onPress: () => router.push('/more/rates') },
            { icon: 'language-outline', label: t.more.languageRow, onPress: () => router.push('/more/language') },
            { icon: 'information-circle-outline', label: t.more.aboutTitle, onPress: () => router.push('/more/about') },
          ]}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  heading: { ...typography.overline, color: colors.textMuted, paddingHorizontal: spacing.xs },
});
