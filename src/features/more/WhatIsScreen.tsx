import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { mk } from '@/i18n/mk';
import { colors, spacing, typography } from '@/theme';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';

type Block = { title: string; text: string; example: string };

const BLOCKS: readonly Block[] = [
  { title: mk.more.depositTitle, text: mk.more.depositText, example: mk.more.depositExample },
  { title: mk.more.loanTitle, text: mk.more.loanText, example: mk.more.loanExample },
];

/** Plain-language explanation of a deposit and a loan, with one example each. */
export function WhatIsScreen() {
  return (
    <Screen title={mk.more.whatIsTitle} scroll onBack={router.back}>
      <View style={styles.list}>
        {BLOCKS.map((block) => (
          <Card key={block.title}>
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
  list: { padding: spacing.lg, gap: spacing.md },
  block: { gap: spacing.sm },
  title: { ...typography.title, color: colors.primaryDark },
  text: { ...typography.body, color: colors.text },
  example: { ...typography.body, color: colors.textMuted },
});
