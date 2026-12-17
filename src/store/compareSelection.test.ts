import type { Deposit, Loan } from '@/domain/types';

import { applyReplace, applyToggle, type CompareSelection } from './compareSelection';

function deposit(id: string): Deposit {
  return {
    id,
    bankId: null,
    bankName: 'Банка',
    currency: 'MKD',
    termMonths: 12,
    isSight: false,
    minAmount: null,
    rateType: 'Фиксна',
    nominalRate: 3,
    info: '',
    updatedAt: '2026-12-16T00:00:00',
  };
}

function loan(id: string): Loan {
  return {
    id,
    bankId: null,
    bankName: 'Банка',
    loanType: 'Станбен',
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
  };
}

const empty: CompareSelection = { kind: null, items: [] };

describe('applyToggle', () => {
  it('adds an offer and sets the kind', () => {
    const { selection, outcome } = applyToggle(empty, deposit('a'), 'deposit');
    expect(outcome).toBe('added');
    expect(selection.kind).toBe('deposit');
    expect(selection.items.map((i) => i.id)).toEqual(['a']);
  });

  it('removes an offer that is already selected', () => {
    const one = applyToggle(empty, deposit('a'), 'deposit').selection;
    const two = applyToggle(one, deposit('b'), 'deposit').selection;
    const { selection, outcome } = applyToggle(two, deposit('a'), 'deposit');
    expect(outcome).toBe('removed');
    expect(selection.items.map((i) => i.id)).toEqual(['b']);
  });

  it('resets the kind when the last offer is removed', () => {
    const one = applyToggle(empty, loan('a'), 'loan').selection;
    expect(applyToggle(one, loan('a'), 'loan').selection).toEqual(empty);
  });

  it('refuses a 4th offer', () => {
    let selection = empty;
    for (const id of ['a', 'b', 'c']) selection = applyToggle(selection, deposit(id), 'deposit').selection;
    const result = applyToggle(selection, deposit('d'), 'deposit');
    expect(result.outcome).toBe('full');
    expect(result.selection.items).toHaveLength(3);
  });

  it('still removes when the selection is full', () => {
    let selection = empty;
    for (const id of ['a', 'b', 'c']) selection = applyToggle(selection, deposit(id), 'deposit').selection;
    expect(applyToggle(selection, deposit('c'), 'deposit').outcome).toBe('removed');
  });

  it('asks before mixing kinds and leaves the selection unchanged', () => {
    const one = applyToggle(empty, deposit('a'), 'deposit').selection;
    const result = applyToggle(one, loan('x'), 'loan');
    expect(result.outcome).toBe('switch-kind');
    expect(result.selection).toBe(one);
  });
});

describe('applyReplace', () => {
  it('sets the kind and the offers', () => {
    const selection = applyReplace('loan', [loan('a'), loan('b')]);
    expect(selection.kind).toBe('loan');
    expect(selection.items.map((i) => i.id)).toEqual(['a', 'b']);
  });

  it('keeps at most 3 offers, the first ones', () => {
    const selection = applyReplace('deposit', ['a', 'b', 'c', 'd'].map(deposit));
    expect(selection.items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('drops duplicate ids before counting', () => {
    const selection = applyReplace('deposit', ['a', 'a', 'b', 'c'].map(deposit));
    expect(selection.items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('gives the empty selection for an empty list', () => {
    expect(applyReplace('deposit', [])).toEqual(empty);
  });
});
