import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { spacing } from '@/theme';
import { Screen } from '@/ui/Screen';

import { GlossaryRow } from './components/GlossaryRow';

/** The glossary terms in the order they are shown. */
const ENTRIES: readonly (keyof Strings['glossary'])[] = [
  'nominalRate',
  'totalCost',
  'rateType',
  'fxClause',
  'sightDeposit',
  'secured',
  'term',
];

/** Glossary of the terms used in the app, as collapsible rows. */
export function GlossaryScreen() {
  const t = useStrings();
  return (
    <Screen title={t.more.glossaryTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        {ENTRIES.map((key) => (
          <GlossaryRow key={key} term={t.glossary[key].term} text={t.glossary[key].text} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Screen's scroll content already pads the page.
  list: { gap: spacing.md },
});
