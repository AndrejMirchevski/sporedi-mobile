import type { Strings } from '@/i18n';

import { goto, navChips, open } from './chips';
import type { Chip, ExtraTopic, GlossaryKey, HelpNode, HowToKey } from './flowTypes';

/**
 * The explaining part of the script: "Објасни ми поим" (flow C) and "Како да …?" (flow D).
 * Explanations reuse the glossary, More and disclaimer texts; nothing here needs offer data.
 */

/** In the order they appear in the Поимник. */
const GLOSSARY_KEYS: readonly GlossaryKey[] = [
  'nominalRate',
  'totalCost',
  'fxClause',
  'sightDeposit',
  'rateType',
  'secured',
  'term',
];
const EXTRA_TOPICS: readonly ExtraTopic[] = ['whatIs', 'accuracy', 'source'];
const HOW_TO_KEYS: readonly HowToKey[] = [
  'filterDeposits',
  'filterLoans',
  'moreFilters',
  'sort',
  'compare',
  'calculate',
  'best',
  'bankPage',
  'remember',
  'rates',
  'tutorial',
];

type Related = 'deposit' | 'loan' | 'both' | 'none';

/** "Find a deposit / loan" chips after an explanation, so the user can act on what they just learned. */
function relatedChips(t: Strings, related: Related): Chip[] {
  const deposit = goto(t.help.menu.findDeposit, 'depCurrency');
  const loan = goto(t.help.menu.findLoan, 'loanType');
  if (related === 'deposit') return [deposit];
  if (related === 'loan') return [loan];
  if (related === 'both') return [deposit, loan];
  return [];
}

function explanation(say: (t: Strings) => string, related: Related): HelpNode {
  return {
    say: ({ t }) => say(t),
    chips: ({ t }) => [...relatedChips(t, related), goto(t.help.explain.other, 'explain'), ...navChips(t)],
  };
}

function glossaryNode(key: GlossaryKey, related: Related): HelpNode {
  return explanation((t) => `${t.glossary[key].term}\n\n${t.glossary[key].text}`, related);
}

function howToNode(key: HowToKey, actions: (t: Strings) => Chip[]): HelpNode {
  return {
    say: ({ t }) => t.help.howTo.items[key].answer,
    chips: ({ t }) => [...actions(t), goto(t.help.howTo.other, 'howTo'), ...navChips(t)],
  };
}

const openLists = (t: Strings): Chip[] => [
  open(t.help.howTo.openDeposits, '/deposits'),
  open(t.help.howTo.openLoans, '/loans'),
];
const noActions = (): Chip[] => [];

export const infoNodes = {
  explain: {
    say: ({ t }) => t.help.explain.intro,
    chips: ({ t }) => [
      ...GLOSSARY_KEYS.map((key) => goto(t.glossary[key].term, `explain:${key}`)),
      ...EXTRA_TOPICS.map((topic) => goto(t.help.explain[topic], `explain:${topic}`)),
      ...navChips(t),
    ],
  },
  'explain:nominalRate': glossaryNode('nominalRate', 'deposit'),
  'explain:totalCost': glossaryNode('totalCost', 'loan'),
  'explain:fxClause': glossaryNode('fxClause', 'loan'),
  'explain:sightDeposit': glossaryNode('sightDeposit', 'deposit'),
  'explain:rateType': glossaryNode('rateType', 'none'),
  'explain:secured': glossaryNode('secured', 'loan'),
  'explain:term': glossaryNode('term', 'none'),
  'explain:whatIs': explanation(
    (t) =>
      `${t.more.depositTitle}: ${t.more.depositText} ${t.more.depositExample}\n\n` +
      `${t.more.loanTitle}: ${t.more.loanText} ${t.more.loanExample}`,
    'both',
  ),
  'explain:accuracy': explanation((t) => t.disclaimer.text, 'none'),
  'explain:source': explanation((t) => `${t.more.aboutText} ${t.more.aboutUpdates}`, 'none'),

  howTo: {
    say: ({ t }) => t.help.howTo.intro,
    chips: ({ t }) => [
      ...HOW_TO_KEYS.map((key) => goto(t.help.howTo.items[key].question, `howTo:${key}`)),
      ...navChips(t),
    ],
  },
  'howTo:filterDeposits': howToNode('filterDeposits', (t) => [open(t.help.howTo.openDeposits, '/deposits')]),
  'howTo:filterLoans': howToNode('filterLoans', (t) => [open(t.help.howTo.openLoans, '/loans')]),
  'howTo:moreFilters': howToNode('moreFilters', openLists),
  'howTo:sort': howToNode('sort', openLists),
  'howTo:compare': howToNode('compare', (t) => [
    open(t.help.howTo.openCompare, '/compare'),
    goto(t.help.compare.helpDeposit, 'depCurrency'),
    goto(t.help.compare.helpLoan, 'loanType'),
  ]),
  'howTo:calculate': howToNode('calculate', (t) => relatedChips(t, 'both')),
  'howTo:best': howToNode('best', noActions),
  'howTo:bankPage': howToNode('bankPage', noActions),
  'howTo:remember': howToNode('remember', noActions),
  'howTo:rates': howToNode('rates', (t) => [open(t.help.howTo.openRates, '/more/rates', true)]),
  'howTo:tutorial': howToNode('tutorial', (t) => [open(t.help.howTo.openTutorial, '/more/tutorial', true)]),
} satisfies Record<string, HelpNode>;
