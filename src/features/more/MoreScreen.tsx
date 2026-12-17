import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { spacing } from '@/theme';
import { Screen } from '@/ui/Screen';

import { MoreRow } from './components/MoreRow';

/** The "Повеќе" tab: a list of rows that open the explanation, glossary, tutorial, about, language and help screens. */
export function MoreScreen() {
  const t = useStrings();
  return (
    <Screen title={t.more.title} scroll>
      <View style={styles.list}>
        <MoreRow icon="help-circle" title={t.more.whatIsTitle} onPress={() => router.push('/more/what-is')} />
        <MoreRow icon="book" title={t.more.glossaryTitle} onPress={() => router.push('/more/glossary')} />
        <MoreRow icon="footsteps" title={t.more.tutorialTitle} onPress={() => router.push('/more/tutorial')} />
        <MoreRow icon="information-circle" title={t.more.aboutTitle} onPress={() => router.push('/more/about')} />
        <MoreRow icon="language" title={t.more.languageRow} onPress={() => router.push('/more/language')} />
        <MoreRow icon="cash" title={t.more.exchangeRow} onPress={() => router.push('/more/rates')} />
        <MoreRow icon="chatbubbles" title={t.more.helpRow} onPress={() => router.push('/help')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
});
