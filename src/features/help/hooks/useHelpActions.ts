import { router } from 'expo-router';
import { Alert } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { useCompareSelection, type CompareItem } from '@/store/compareSelection';

import type { Chip, HelpNode } from '../flowTypes';
import type { AdvisorResult } from './useAdvisorResult';
import type { HelpChat } from './useHelpChat';

/** What a chip tap does: move the conversation, open a screen, or compare the recommended offers. */
export function useHelpActions(chat: HelpChat, node: HelpNode, advisor: AdvisorResult): (chip: Chip) => void {
  const t = useStrings();
  const compare = useCompareSelection();

  const compareResults = () => {
    const kind = node.result;
    if (kind === undefined) return;
    const offers: CompareItem[] =
      kind === 'deposit' ? advisor.depositPicks.map((pick) => pick.offer) : advisor.loanPicks.map((pick) => pick.offer);
    const apply = () => {
      compare.replaceWith(kind, offers);
      router.dismissTo('/compare');
    };
    const alreadySelected =
      compare.kind === kind && compare.count === offers.length && offers.every((offer) => compare.isSelected(offer.id));
    if (compare.count === 0 || alreadySelected) {
      apply();
      return;
    }
    // Never replace offers the user picked by hand without asking.
    Alert.alert(t.help.result.replaceTitle, t.help.result.replaceMessage, [
      { text: t.compare.cancel, style: 'cancel' },
      { text: t.help.result.replaceConfirm, onPress: apply },
    ]);
  };

  return (chip: Chip) => {
    const { action } = chip;
    switch (action.type) {
      case 'goto':
        chat.go(action.node, chip.label);
        return;
      case 'answer':
        chat.go(action.node, chip.label, action.answers);
        return;
      case 'back':
        chat.back();
        return;
      case 'restart':
        chat.restart();
        return;
      case 'retry':
        advisor.retry();
        return;
      case 'open':
        // A tab closes the chat (dismissTo goes back to the tabs and selects that tab); others open on top of it.
        if (action.stay) router.push(action.href);
        else router.dismissTo(action.href);
        return;
      case 'compare':
        compareResults();
        return;
    }
  };
}
