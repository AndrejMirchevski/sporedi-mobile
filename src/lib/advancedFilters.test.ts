import type { Deposit, Loan } from '@/domain/types';

import {
  applyDepositAdvancedFilters,
  applyLoanAdvancedFilters,
  countAdvancedFilters,
  orderTermRange,
} from './advancedFilters';

function deposit(id: string, termMonths: number | null, minAmount: number | null, nominalRate: number): Deposit {
  return {
    id,
    bankId: null,
    bankName: id,
    currency: 'MKD',
    termMonths,
    isSight: termMonths === null,
    minAmount,
    rateType: 'Фиксна',
    nominalRate,
    info: '',
    updatedAt: '2026-12-16T10:00:00',
  };
}

function loan(id: string, termMonths: number | null, maxAmount: number | null, totalCostRate: number): Loan {
  return {
    id,
    bankId: null,
    bankName: id,
    loanType: 'Станбени',
    incomeType: 'Банката',
    rateType: 'Фиксна',
    currency: 'MKD',
    fxClause: false,
    secured: true,
    maxAmount,
    termMonths,
    nominalRate: 5,
    totalCostRate,
    info: '',
    updatedAt: '2026-12-16T10:00:00',
  };
}

const ids = (list: { id: string }[]) => list.map((offer) => offer.id);

describe('applyDepositAdvancedFilters', () => {
  const deposits = [
    deposit('sight', null, null, 0.1),
    deposit('m3', 3, 1000, 1.5),
    deposit('m6', 6, 5000, 2),
    deposit('m12', 12, 50000, 3.1),
    deposit('m24', 24, null, 3.5),
  ];

  it('returns every offer when no filter is set', () => {
    expect(ids(applyDepositAdvancedFilters(deposits, {}))).toEqual(['sight', 'm3', 'm6', 'm12', 'm24']);
  });

  it('keeps terms inside the range, ends included, and drops sight deposits', () => {
    expect(ids(applyDepositAdvancedFilters(deposits, { termMin: 6, termMax: 12 }))).toEqual(['m6', 'm12']);
  });

  it('works with only one end of the range', () => {
    expect(ids(applyDepositAdvancedFilters(deposits, { termMin: 12 }))).toEqual(['m12', 'm24']);
    expect(ids(applyDepositAdvancedFilters(deposits, { termMax: 3 }))).toEqual(['m3']);
  });

  it('keeps offers whose minimum amount fits "my amount", or is unknown', () => {
    expect(ids(applyDepositAdvancedFilters(deposits, { myAmount: 5000 }))).toEqual(['sight', 'm3', 'm6', 'm24']);
  });

  it('keeps offers at or above the minimum rate', () => {
    expect(ids(applyDepositAdvancedFilters(deposits, { minRate: 3.1 }))).toEqual(['m12', 'm24']);
  });

  it('combines filters', () => {
    expect(ids(applyDepositAdvancedFilters(deposits, { termMin: 3, myAmount: 5000, minRate: 2 }))).toEqual([
      'm6',
      'm24',
    ]);
  });
});

describe('applyLoanAdvancedFilters', () => {
  const loans = [
    loan('l1', 12, 100000, 6),
    loan('l2', 60, 500000, 7.5),
    loan('l3', 120, null, 8),
    loan('l4', null, 2000000, 9),
    loan('unknown-cost', 36, 300000, 0),
  ];

  it('returns every loan when no filter is set', () => {
    expect(applyLoanAdvancedFilters(loans, {})).toHaveLength(5);
  });

  it('keeps loans whose maximum amount covers the amount needed, or is unknown', () => {
    expect(ids(applyLoanAdvancedFilters(loans, { amountNeeded: 400000 }))).toEqual(['l2', 'l3', 'l4']);
  });

  it('keeps loans at or below the СВТ limit and drops an unknown СВТ of 0', () => {
    expect(ids(applyLoanAdvancedFilters(loans, { maxTotalCostRate: 7.5 }))).toEqual(['l1', 'l2']);
  });

  it('keeps terms inside the range and drops loans without a term', () => {
    expect(ids(applyLoanAdvancedFilters(loans, { termMin: 24, termMax: 120 }))).toEqual([
      'l2',
      'l3',
      'unknown-cost',
    ]);
  });
});

describe('countAdvancedFilters', () => {
  it('is 0 when nothing is set', () => {
    expect(countAdvancedFilters({})).toBe(0);
    expect(countAdvancedFilters({ minRate: undefined })).toBe(0);
  });

  it('counts the term range once', () => {
    expect(countAdvancedFilters({ termMin: 6, termMax: 24 })).toBe(1);
    expect(countAdvancedFilters({ termMax: 24, myAmount: 50000, minRate: 2 })).toBe(3);
  });
});

describe('orderTermRange', () => {
  it('swaps a reversed range', () => {
    expect(orderTermRange({ termMin: 24, termMax: 6 })).toEqual({ termMin: 6, termMax: 24 });
  });

  it('leaves a correct or open range alone', () => {
    expect(orderTermRange({ termMin: 6, termMax: 24 })).toEqual({ termMin: 6, termMax: 24 });
    expect(orderTermRange({ termMin: 6 })).toEqual({ termMin: 6 });
  });
});
