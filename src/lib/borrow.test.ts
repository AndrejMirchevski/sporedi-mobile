import type { Loan } from '@/domain/types';

import {
  bestBorrowOfferIds,
  borrowOffers,
  borrowTerms,
  borrowTypes,
  DEFAULT_LOAN_TYPE,
  pickLoanType,
  pickTerm,
} from './borrow';

let counter = 0;

function loan(overrides: Partial<Loan> = {}): Loan {
  counter += 1;
  return {
    id: `l${counter}`,
    bankId: counter,
    bankName: `Банка ${counter}`,
    loanType: DEFAULT_LOAN_TYPE,
    incomeType: 'Банката',
    rateType: 'Фиксна',
    currency: 'MKD',
    fxClause: false,
    secured: false,
    maxAmount: null,
    termMonths: 60,
    nominalRate: 6,
    totalCostRate: 7,
    info: '',
    updatedAt: '2026-12-17T00:00:00',
    ...overrides,
  };
}

const needs = { loanType: DEFAULT_LOAN_TYPE, months: 60, payment: 10000 };
const ids = (loans: readonly Loan[]) => borrowOffers(loans, needs).map((offer) => offer.loan.id);

describe('borrowOffers', () => {
  it('keeps only denar loans of the type with exactly that term', () => {
    const match = loan({ id: 'match' });
    const others = [loan({ currency: 'EUR' }), loan({ loanType: 'Станбени' }), loan({ termMonths: 84 })];
    expect(ids([match, ...others, loan({ termMonths: null })])).toEqual(['match']);
  });

  it('caps the amount at the bank maximum and says so', () => {
    const [open, limited] = borrowOffers([loan({ maxAmount: 300000 }), loan()], needs);
    expect(open.amount).toBeCloseTo(517255.61, 2);
    expect(open.capped).toBe(false);
    expect(limited.amount).toBe(300000);
    expect(limited.capped).toBe(true);
  });

  it('puts the highest amount first and keeps one offer per bank', () => {
    const list = [
      loan({ id: 'dear', bankName: 'А', nominalRate: 9 }),
      loan({ id: 'cheap', bankName: 'А', nominalRate: 5 }),
      loan({ id: 'other', bankName: 'Б', nominalRate: 7 }),
    ];
    expect(ids(list)).toEqual(['cheap', 'other']);
  });

  it('breaks a tie with the trustworthy СВТ, an unreliable one last', () => {
    const list = [
      loan({ id: 'unreliable', maxAmount: 100000, totalCostRate: 0.3 }),
      loan({ id: 'dear', maxAmount: 100000, totalCostRate: 9 }),
      loan({ id: 'cheap', maxAmount: 100000, totalCostRate: 7 }),
    ];
    expect(ids(list)).toEqual(['cheap', 'dear', 'unreliable']);
  });

  it('gives nothing for a payment of 0', () => {
    expect(borrowOffers([loan()], { ...needs, payment: 0 })).toEqual([]);
  });
});

describe('bestBorrowOfferIds', () => {
  const best = (loans: readonly Loan[]) => [...bestBorrowOfferIds(borrowOffers(loans, needs))];

  it('marks the lowest СВТ, not the highest amount', () => {
    const list = [
      loan({ id: 'most', nominalRate: 5, totalCostRate: 24 }),
      loan({ id: 'cheapest', nominalRate: 6, totalCostRate: 10 }),
    ];
    expect(ids(list)).toEqual(['most', 'cheapest']);
    expect(best(list)).toEqual(['cheapest']);
  });

  it('marks every offer tied on the lowest СВТ', () => {
    expect(best([loan({ id: 'a', nominalRate: 5 }), loan({ id: 'b' })])).toEqual(['a', 'b']);
  });

  it('never marks a СВТ that cannot be trusted', () => {
    const unreliable = loan({ id: 'unreliable', nominalRate: 5, totalCostRate: 0.3 });
    expect(best([unreliable, loan({ id: 'trusted' })])).toEqual(['trusted']);
    expect(best([unreliable])).toEqual([]);
  });
});

describe('choices', () => {
  const list = [loan({ termMonths: 84 }), loan({ termMonths: 12 }), loan({ loanType: 'Станбени', termMonths: 360 })];

  it('offers only the types and terms that have denar loans', () => {
    const euroOnly = loan({ loanType: 'Само евра', currency: 'EUR' });
    expect(borrowTypes([...list, euroOnly])).toEqual([DEFAULT_LOAN_TYPE, 'Станбени']);
    expect(borrowTerms(list, DEFAULT_LOAN_TYPE)).toEqual([12, 84]);
  });

  it('defaults to the consumer loan and keeps a valid choice', () => {
    const types = borrowTypes(list);
    expect(pickLoanType(types, undefined)).toBe(DEFAULT_LOAN_TYPE);
    expect(pickLoanType(types, 'Станбени')).toBe('Станбени');
    expect(pickLoanType(['Станбени'], undefined)).toBe('Станбени');
    expect(pickLoanType([], undefined)).toBeUndefined();
  });

});

describe('pickTerm', () => {
  /** One loan per bank for each term, `banks` of them. */
  const offered = (termMonths: number, banks: number) =>
    Array.from({ length: banks }, () => loan({ termMonths }));
  const pick = (loans: readonly Loan[], chosen?: number) => pickTerm(loans, DEFAULT_LOAN_TYPE, chosen);

  it('preselects 60 months when at least 3 banks offer it', () => {
    expect(pick([...offered(60, 3), ...offered(95, 5)])).toBe(60);
  });

  it('otherwise preselects the term with the most banks', () => {
    expect(pick([...offered(60, 2), ...offered(84, 3), ...offered(95, 5)])).toBe(95);
    expect(pick([...offered(12, 2), ...offered(84, 2)])).toBe(84);
  });

  it('counts banks, not offers', () => {
    const oneBank = [1, 2, 3].map(() => loan({ bankName: 'А', termMonths: 60 }));
    expect(pick([...oneBank, ...offered(84, 2)])).toBe(84);
  });

  it('keeps the chosen term while the type has it', () => {
    const loans = [...offered(12, 1), ...offered(95, 5)];
    expect(pick(loans, 12)).toBe(12);
    expect(pick(loans, 360)).toBe(95);
    expect(pick([], 60)).toBeUndefined();
  });
});
