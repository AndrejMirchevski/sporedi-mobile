import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { spacing } from '@/theme';
import { Screen } from '@/ui/Screen';

import { MoreRow } from './components/MoreRow';

/** The "Повеќе" tab: a list of rows that open the explanation, glossary, tutorial and about screens. */
export function MoreScreen() {
  return (
    <Screen title={mk.more.title} scroll>
      <View style={styles.list}>
        <MoreRow icon="help-circle" title={mk.more.whatIsTitle} onPress={() => router.push('/more/what-is')} />
        <MoreRow icon="book" title={mk.more.glossaryTitle} onPress={() => router.push('/more/glossary')} />
        <MoreRow icon="footsteps" title={mk.more.tutorialTitle} onPress={() => router.push('/more/tutorial')} />
        <MoreRow icon="information-circle" title={mk.more.aboutTitle} onPress={() => router.push('/more/about')} />
        <MoreRow icon="language" title={mk.more.languageRow} />
        <MoreRow icon="cash" title={mk.more.exchangeRow} />
        <MoreRow icon="chatbubbles" title={mk.more.helpRow} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
});
