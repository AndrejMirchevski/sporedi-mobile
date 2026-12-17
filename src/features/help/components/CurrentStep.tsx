import { StyleSheet, View } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { spacing } from '@/theme';

import { navChips } from '../chips';
import type { Chip, HelpNode, NodeContext } from '../flowTypes';
import type { AdvisorResult } from '../hooks/useAdvisorResult';
import { quickAmounts } from '../options';
import { AmountInput } from './AmountInput';
import { Bubble } from './Bubble';
import { ChipRow } from './ChipRow';
import { ResultBlock } from './ResultBlock';

type Props = {
  node: HelpNode;
  ctx: NodeContext;
  advisor: AdvisorResult;
  onChip: (chip: Chip) => void;
  onAmount: (amount: number) => void;
};

/**
 * What the user can do at the newest step, under the assistant's message: the 4 data states
 * (typing bubble, error bubble with retry, the result or "no offer", the chips), the amount field and the chips.
 */
export function CurrentStep({ node, ctx, advisor, onChip, onAmount }: Props) {
  const t = useStrings();

  if (advisor.status === 'loading') {
    return <Bubble from="bot" text={t.help.typing} loading />;
  }
  if (advisor.status === 'error') {
    const retry: Chip = { label: t.ui.retry, action: { type: 'retry' }, tone: 'action' };
    return (
      <View style={styles.wrap}>
        <Bubble from="bot" text={advisor.errorMessage} />
        <ChipRow chips={[retry, ...navChips(t)]} onPress={onChip} />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {node.result ? (
        <ResultBlock kind={node.result} depositPicks={advisor.depositPicks} loanPicks={advisor.loanPicks} />
      ) : null}
      {node.amountInput && ctx.answers.currency !== undefined ? (
        <AmountInput
          currency={ctx.answers.currency}
          quick={quickAmounts(node.amountInput.kind, ctx.answers.currency)}
          onSubmit={onAmount}
        />
      ) : null}
      <ChipRow chips={node.chips(ctx)} onPress={onChip} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
});
