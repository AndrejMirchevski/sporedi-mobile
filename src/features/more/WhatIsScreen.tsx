import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import type { Strings } from '@/i18n';
import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

type Block = { key: string; title: string; text: string; example: string };

function blocks(t: Strings): Block[] {
  return [
    { key: 'deposit', title: t.more.depositTitle, text: t.more.depositText, example: t.more.depositExample },
    { key: 'loan', title: t.more.loanTitle, text: t.more.loanText, example: t.more.loanExample },
  ];
}

/** Plain-language explanation of a deposit and a loan, with one example each. */
export function WhatIsScreen() {
  const t = useStrings();
  return (
    <Screen title={t.more.whatIsTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        {blocks(t).map((block) => (
          <Card key={block.key}>
            <View style={styles.block}>
              <Text style={styles.title}>{block.title}</Text>
              <Text style={styles.text}>{block.text}</Text>
              <Text style={styles.example}>{block.example}</Text>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Screen's scroll content already pads the page.
  list: { gap: spacing.md },
  block: { gap: spacing.sm },
  title: { ...typography.title, color: colors.primaryDark },
  text: { ...typography.body, color: colors.text },
  example: { ...typography.body, color: colors.textMuted },
});
