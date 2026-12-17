import type { Strings } from '@/i18n';
import { formatMoney, formatTerm } from '@/lib/format';

import { answer, currencyLabel, goto, loanTermLabel, navChips, open, rateTypeChips } from './chips';
import type { Answers, Chip, HelpNode, NodeContext, NodeId } from './flowTypes';
import { infoNodes } from './infoFlows';
import { currenciesOf, depositsFor, depositTermsOf, loansFor, loanTermsOf, loanTypesOf, rateTypesOf } from './options';

/**
 * The help assistant's script: what the bot says at each step and where each chip leads.
 * Plain data, so adding a question means adding a node. Texts come from `t.help` (all three languages).
 */

/** Longest-term choices after "Не знам". */
const MAX_TERM_CHOICES = [12, 24, 36];

function amountText({ amount, currency }: Answers): string {
  return amount === undefined || currency === undefined ? '' : formatMoney(amount, currency);
}

function rateText(t: Strings, { rateType }: Answers): string {
  return rateType === undefined ? '' : t.help.rateSuffix(rateType);
}

function depositTermText(t: Strings, { months, maxMonths }: Answers): string {
  if (months === 0) return t.help.deposit.termSight;
  if (months === null || months === undefined) return maxMonths === undefined ? '' : t.help.deposit.termUpTo(maxMonths);
  return t.help.deposit.termExact(formatTerm(months));
}

/** Action chips under a result; with no result only "Промени износ" (plus back / restart). */
function resultChips(ctx: NodeContext, kind: 'deposit' | 'loan'): Chip[] {
  const { t, resultCount } = ctx;
  const changeAmount = goto(t.help.result.changeAmount, kind === 'deposit' ? 'depChangeAmount' : 'loanChangeAmount');
  if (resultCount === 0) return [changeAmount, ...navChips(t)];
  return [
    { label: t.help.result.compare, action: { type: 'compare' }, tone: 'action' },
    kind === 'deposit'
      ? open(t.help.result.showAllDeposits, '/deposits')
      : open(t.help.result.showAllLoans, '/loans'),
    changeAmount,
    ...navChips(t),
  ];
}

const depositNodes = {
  depCurrency: {
    needs: 'deposit',
    say: ({ t }) => t.help.deposit.currency,
    chips: ({ t, data }) => [
      ...currenciesOf(data.deposits).map((code) => answer(currencyLabel(t, code), { currency: code }, 'depAmount')),
      ...navChips(t),
    ],
  },
  depAmount: {
    say: ({ t }) => t.help.deposit.amount,
    amountInput: { kind: 'deposit', next: 'depEarly' },
    chips: ({ t }) => navChips(t),
  },
  depChangeAmount: {
    say: ({ t }) => t.help.deposit.amount,
    amountInput: { kind: 'deposit', next: 'depResult' },
    chips: ({ t }) => navChips(t),
  },
  depEarly: {
    needs: 'deposit',
    say: ({ t }) => t.help.deposit.early,
    chips: ({ t, data, answers }) => {
      const hasSight = depositsFor(data.deposits, answers.currency, answers.amount).some((d) => d.isSight);
      return [
        ...(hasSight ? [answer(t.help.deposit.earlyYes, { months: 0, maxMonths: undefined }, 'depRate')] : []),
        goto(t.help.deposit.earlyNo, 'depTerm'),
        goto(t.help.whatIsThis, 'explain:sightDeposit'),
        ...navChips(t),
      ];
    },
  },
  depTerm: {
    needs: 'deposit',
    say: ({ t }) => t.help.deposit.term,
    chips: ({ t, data, answers }) => [
      ...depositTermsOf(depositsFor(data.deposits, answers.currency, answers.amount)).map((months) =>
        answer(formatTerm(months), { months, maxMonths: undefined }, 'depRate'),
      ),
      goto(t.help.deposit.dontKnow, 'depMaxTerm'),
      ...navChips(t),
    ],
  },
  depMaxTerm: {
    say: ({ t }) => t.help.deposit.maxTerm,
    chips: ({ t }) => [
      ...MAX_TERM_CHOICES.map((max) => answer(t.help.deposit.upTo(max), { months: null, maxMonths: max }, 'depRate')),
      ...navChips(t),
    ],
  },
  depRate: {
    needs: 'deposit',
    say: ({ t }) => t.help.deposit.rateType,
    chips: ({ t, data, answers }) => [
      ...rateTypeChips(t, rateTypesOf(depositsFor(data.deposits, answers.currency)), 'depResult'),
      ...navChips(t),
    ],
  },
  depResult: {
    result: 'deposit',
    say: ({ t, answers }) =>
      t.help.deposit.search(amountText(answers), depositTermText(t, answers) + rateText(t, answers)),
    chips: (ctx) => resultChips(ctx, 'deposit'),
  },
} satisfies Record<string, HelpNode>;

const loanNodes = {
  loanType: {
    needs: 'loan',
    say: ({ t }) => t.help.loan.type,
    chips: ({ t, data }) => [
      ...loanTypesOf(data.loans).map((name) => answer(name, { loanType: name }, 'loanCurrency')),
      ...navChips(t),
    ],
  },
  loanCurrency: {
    needs: 'loan',
    say: ({ t }) => t.help.loan.currency,
    chips: ({ t, data, answers }) => [
      ...currenciesOf(loansFor(data.loans, answers.loanType)).map((code) =>
        answer(currencyLabel(t, code), { currency: code }, 'loanAmount'),
      ),
      goto(t.help.loan.whatIsFx, 'explain:fxClause'),
      ...navChips(t),
    ],
  },
  loanAmount: {
    say: ({ t }) => t.help.loan.amount,
    amountInput: { kind: 'loan', next: 'loanTerm' },
    chips: ({ t }) => navChips(t),
  },
  loanChangeAmount: {
    say: ({ t }) => t.help.loan.amount,
    amountInput: { kind: 'loan', next: 'loanResult' },
    chips: ({ t }) => navChips(t),
  },
  loanTerm: {
    needs: 'loan',
    say: ({ t }) => t.help.loan.term,
    chips: ({ t, data, answers }) => [
      ...loanTermsOf(loansFor(data.loans, answers.loanType, answers.currency, answers.amount)).map((months) =>
        answer(loanTermLabel(t, months), { months }, 'loanRate'),
      ),
      ...navChips(t),
    ],
  },
  loanRate: {
    needs: 'loan',
    say: ({ t }) => t.help.loan.rateType,
    chips: ({ t, data, answers }) => [
      ...rateTypeChips(t, rateTypesOf(loansFor(data.loans, answers.loanType, answers.currency)), 'loanResult'),
      ...navChips(t),
    ],
  },
  loanResult: {
    result: 'loan',
    say: ({ t, answers }) =>
      t.help.loan.search(
        answers.loanType ?? '',
        amountText(answers),
        (typeof answers.months === 'number' ? loanTermLabel(t, answers.months) : '') + rateText(t, answers),
      ),
    chips: (ctx) => resultChips(ctx, 'loan'),
  },
} satisfies Record<string, HelpNode>;

const menuNodes = {
  menu: {
    say: ({ t }) => t.help.greeting,
    chips: ({ t }) => [
      goto(t.help.menu.findDeposit, 'depCurrency'),
      goto(t.help.menu.findLoan, 'loanType'),
      goto(t.help.menu.explain, 'explain'),
      goto(t.help.menu.howTo, 'howTo'),
      goto(t.help.menu.compare, 'compareHelp'),
      // Opens on top of the chat, so "back" returns to it.
      open(t.borrow.title, '/borrow', true),
    ],
  },
  compareHelp: {
    say: ({ t }) => t.help.compare.intro,
    chips: ({ t }) => [
      open(t.help.compare.haveSelection, '/compare'),
      goto(t.help.compare.helpDeposit, 'depCurrency'),
      goto(t.help.compare.helpLoan, 'loanType'),
      ...navChips(t),
    ],
  },
} satisfies Record<string, HelpNode>;

/** Every step of the conversation. tsc fails if a `NodeId` has no node. */
export const NODES: Record<NodeId, HelpNode> = { ...menuNodes, ...depositNodes, ...loanNodes, ...infoNodes };
