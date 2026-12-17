import { router } from 'expo-router';
import { useRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { formatMoney } from '@/lib/format';
import { spacing } from '@/theme';
import { Screen } from '@/ui/Screen';

import { Bubble } from './components/Bubble';
import { CurrentStep } from './components/CurrentStep';
import type { NodeContext } from './flowTypes';
import { NODES } from './flows';
import { useAdvisorResult } from './hooks/useAdvisorResult';
import { useHelpActions } from './hooks/useHelpActions';
import { useHelpChat } from './hooks/useHelpChat';
import { useScrollToCurrent } from './hooks/useScrollToCurrent';

/**
 * "Помош": a scripted chat (no AI, no network of its own) that explains terms, opens screens and
 * recommends offers from today's NBRM data. The user answers by tapping chips or typing an amount.
 */
export function HelpScreen() {
  const t = useStrings();
  const chat = useHelpChat();
  const { current } = chat;
  const node = NODES[current.node];
  const advisor = useAdvisorResult(node, current.answers);
  const onChip = useHelpActions(chat, node, advisor);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scroll = useScrollToCurrent(scrollRef);

  const resultCount =
    node.result === 'deposit' ? advisor.depositPicks.length : node.result === 'loan' ? advisor.loanPicks.length : 0;
  const currentCtx: NodeContext = { t, answers: current.answers, data: advisor.data, resultCount };

  const onAmount = (amount: number) => {
    const { currency } = current.answers;
    if (!node.amountInput || currency === undefined) return;
    chat.go(node.amountInput.next, formatMoney(amount, currency), { amount });
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={t.help.title} onBack={router.back}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onLayout={scroll.onLayout}
          onContentSizeChange={scroll.onContentSizeChange}
        >
          {chat.steps.map((step) => {
            const isCurrent = step.key === current.key;
            // Earlier steps only show their text; their chips and results are gone once answered.
            const ctx = isCurrent ? currentCtx : { ...currentCtx, answers: step.answers, resultCount: 0 };
            return (
              <View key={step.key} style={styles.step} onLayout={isCurrent ? scroll.onStepLayout : undefined}>
                {step.reply ? <Bubble from="user" text={step.reply} /> : null}
                <Bubble from="bot" text={NODES[step.node].say(ctx)} />
                {isCurrent ? (
                  <CurrentStep node={node} ctx={ctx} advisor={advisor} onChip={onChip} onAmount={onAmount} />
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  step: { gap: spacing.md },
});
