import type { Deposit, Loan } from '@/domain/types';
import { stringsFor, type Strings } from '@/i18n';
import { mk } from '@/i18n/mk';
import { applyDepositAdvancedFilters } from '@/lib/advancedFilters';
import { recommendDeposits } from '@/lib/advisor';
import { sortBy } from '@/lib/sort';

import type { Chip, HelpData, NodeContext, NodeId } from './flowTypes';
import { NODES } from './flows';
import { addStep, removeStep, type ChatStep } from './hooks/useHelpChat';
import { depositNeedsOf } from './needs';

let counter = 0;

function deposit(overrides: Partial<Deposit>): Deposit {
  counter += 1;
  return {
    id: `d${counter}`,
    bankId: counter,
    bankName: `Банка ${counter}`,
    currency: 'MKD',
    termMonths: 12,
    isSight: false,
    minAmount: null,
    rateType: 'Фиксна',
    nominalRate: 3,
    info: '',
    updatedAt: '2026-12-16T00:00:00',
    ...overrides,
  };
}

function loan(overrides: Partial<Loan>): Loan {
  counter += 1;
  return {
    id: `l${counter}`,
    bankId: counter,
    bankName: `Банка ${counter}`,
    loanType: 'Станбени',
    incomeType: 'Банката',
    rateType: 'Фиксна',
    currency: 'MKD',
    fxClause: false,
    secured: true,
    maxAmount: null,
    termMonths: 120,
    nominalRate: 5,
    totalCostRate: 6,
    info: '',
    updatedAt: '2026-12-16T00:00:00',
    ...overrides,
  };
}

const deposits: Deposit[] = [
  deposit({ id: 'a1', bankName: 'А Банка', nominalRate: 3.1 }),
  deposit({ id: 'a2', bankName: 'А Банка', nominalRate: 3.0, rateType: 'Променлива' }),
  deposit({ id: 'b', bankName: 'Б Банка', nominalRate: 2.9 }),
  deposit({ id: 'c', bankName: 'В Банка', nominalRate: 2.6 }),
  deposit({ id: 'd', bankName: 'Г Банка', nominalRate: 2.1 }),
  deposit({ id: 'rich', bankName: 'Д Банка', nominalRate: 4, minAmount: 1000000 }),
  deposit({ id: 'six', bankName: 'Ѓ Банка', nominalRate: 5, termMonths: 6 }),
  deposit({ id: 'sight', bankName: 'Е Банка', nominalRate: 0.5, termMonths: null, isSight: true }),
  deposit({ id: 'eur', bankName: 'Ж Банка', nominalRate: 9, currency: 'EUR' }),
];
const loans: Loan[] = [
  loan({ id: 'l1', bankName: 'А Банка' }),
  loan({ id: 'l2', bankName: 'Б Банка', loanType: 'Потрошувачки', termMonths: 60 }),
];
const data: HelpData = { deposits, loans };

function ctxOf(step: ChatStep, t: Strings = mk, resultCount = 0): NodeContext {
  return { t, answers: step.answers, data, resultCount };
}

function chipsAt(step: ChatStep, resultCount = 0): Chip[] {
  return NODES[step.node].chips(ctxOf(step, mk, resultCount));
}

const last = (steps: ChatStep[]): ChatStep => steps[steps.length - 1] ?? { key: 0, node: 'menu', answers: {} };

/** Taps the chip with this label at the newest step, like the screen does. */
function tap(steps: ChatStep[], label: string): ChatStep[] {
  const chip = chipsAt(last(steps)).find((it) => it.label === label);
  if (!chip) throw new Error(`no chip "${label}" at ${last(steps).node}`);
  if (chip.action.type === 'goto') return addStep(steps, chip.action.node, label);
  if (chip.action.type === 'answer') return addStep(steps, chip.action.node, label, chip.action.answers);
  throw new Error(`chip "${label}" does not move the conversation`);
}

function typeAmount(steps: ChatStep[], amount: number): ChatStep[] {
  const input = NODES[last(steps).node].amountInput;
  if (!input) throw new Error(`no amount field at ${last(steps).node}`);
  return addStep(steps, input.next, String(amount), { amount });
}

const START: ChatStep[] = [{ key: 0, node: 'menu', answers: {} }];
const FULL: ChatStep = {
  key: 1,
  node: 'menu',
  answers: { currency: 'MKD', amount: 300000, months: 12, loanType: 'Станбени' },
};

describe('help flows', () => {
  it('demo path: МКД, 300.000, Не, 12 месеци, Сеедно gives the deposits list top 3', () => {
    let steps = tap(START, mk.help.menu.findDeposit);
    steps = tap(steps, mk.help.mkd);
    steps = typeAmount(steps, 300000);
    steps = tap(steps, mk.help.deposit.earlyNo);
    steps = tap(steps, '12 месеци');
    steps = tap(steps, mk.help.any);
    expect(last(steps).node).toBe('depResult');

    const needs = depositNeedsOf(last(steps).answers);
    expect(needs).toEqual({ currency: 'MKD', amount: 300000, months: 12, maxMonths: undefined, rateType: undefined });
    const picks = needs ? recommendDeposits(data.deposits, needs) : [];

    // The list with MKD, 12 месеци, "Износ што го имам" 300.000, sorted by rate; best offer of each bank.
    const listed = sortBy(
      applyDepositAdvancedFilters(
        deposits.filter((d) => d.currency === 'MKD' && d.termMonths === 12),
        { myAmount: 300000 },
      ),
      'nominalRate',
      'desc',
    );
    const firstOfEachBank = listed.filter((d, i) => listed.findIndex((o) => o.bankName === d.bankName) === i);
    expect(picks.map((p) => p.offer.id)).toEqual(firstOfEachBank.slice(0, 3).map((d) => d.id));
    expect(picks.map((p) => p.offer.id)).toEqual(['a1', 'b', 'c']);

    const compare = chipsAt(last(steps), picks.length).find((chip) => chip.action.type === 'compare');
    expect(compare?.label).toBe(mk.help.result.compare);
  });

  it('every node can be reached from the menu', () => {
    const reached = new Set<NodeId>(['menu']);
    const queue: NodeId[] = ['menu'];
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
      const step: ChatStep = { ...FULL, node: id };
      const targets = [...chipsAt(step, 3), ...chipsAt(step, 0)].flatMap((chip) =>
        chip.action.type === 'goto' || chip.action.type === 'answer' ? [chip.action.node] : [],
      );
      const input = NODES[id].amountInput;
      for (const target of input ? [...targets, input.next] : targets) {
        if (!reached.has(target)) {
          reached.add(target);
          queue.push(target);
        }
      }
    }
    expect([...reached].sort()).toEqual((Object.keys(NODES) as NodeId[]).sort());
  });

  it('every step except the menu has back and start over, and no chip leads nowhere', () => {
    for (const id of Object.keys(NODES) as NodeId[]) {
      const chips = chipsAt({ ...FULL, node: id }, 3);
      const kinds = chips.map((chip) => chip.action.type);
      if (id !== 'menu') expect(kinds).toEqual(expect.arrayContaining(['back', 'restart']));
      for (const chip of chips) {
        if (chip.action.type === 'goto' || chip.action.type === 'answer') expect(NODES[chip.action.node]).toBeDefined();
      }
    }
  });

  it('offers compare only when there is a result', () => {
    const step: ChatStep = { ...FULL, node: 'depResult' };
    expect(chipsAt(step, 3).some((chip) => chip.action.type === 'compare')).toBe(true);
    expect(chipsAt(step, 0).some((chip) => chip.action.type === 'compare')).toBe(false);
  });

  it('has a text and chip labels for every step in every language', () => {
    for (const language of ['mk', 'en', 'sq'] as const) {
      const t = stringsFor(language);
      for (const id of Object.keys(NODES) as NodeId[]) {
        const ctx = ctxOf({ ...FULL, node: id }, t, 3);
        expect(NODES[id].say(ctx).trim()).not.toBe('');
        for (const chip of NODES[id].chips(ctx)) expect(chip.label.trim()).not.toBe('');
      }
    }
  });
});

describe('help chat steps', () => {
  it('adds answers step by step and back removes the last one with its answer', () => {
    const one = addStep(START, 'depAmount', 'МКД', { currency: 'MKD' });
    const two = addStep(one, 'depEarly', '300.000,00 ден.', { amount: 300000 });
    expect(last(two).answers).toEqual({ currency: 'MKD', amount: 300000 });
    expect(last(removeStep(two)).answers).toEqual({ currency: 'MKD' });
    expect(removeStep(START)).toEqual(START);
  });

  it('"Сеедно" clears an earlier rate type', () => {
    const chosen = addStep(START, 'depRate', 'Фиксна', { rateType: 'Фиксна' });
    expect(last(addStep(chosen, 'depResult', 'Сеедно', { rateType: undefined })).answers.rateType).toBeUndefined();
  });
});
