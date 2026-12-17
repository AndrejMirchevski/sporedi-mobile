import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { spacing } from '@/theme';
import { Screen } from '@/ui/Screen';

import { GlossaryRow } from './components/GlossaryRow';

const ENTRIES = [
  mk.glossary.nominalRate,
  mk.glossary.totalCost,
  mk.glossary.rateType,
  mk.glossary.fxClause,
  mk.glossary.sightDeposit,
  mk.glossary.secured,
  mk.glossary.term,
] as const;

/** Glossary of the terms used in the app, as collapsible rows. */
export function GlossaryScreen() {
  return (
    <Screen title={mk.more.glossaryTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        {ENTRIES.map((entry) => (
          <GlossaryRow key={entry.term} term={entry.term} text={entry.text} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
});
