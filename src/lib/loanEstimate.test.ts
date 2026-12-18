import type { Loan } from '@/domain/types';

import { loanMonthlyPayment } from './calc';
import { estimateLoan, loanHiddenCostShare, loanSchedule, plannedRateChange } from './loanEstimate';

function loan(overrides: Partial<Loan>): Loan {
  return {
    id: 'x',
    bankId: 1,
    bankName: 'Банка',
    loanType: 'Потрошувачки',
    incomeType: '',
    rateType: 'Фиксна',
    currency: 'MKD',
    fxClause: false,
    secured: false,
    maxAmount: null,
    termMonths: 84,
    nominalRate: 4.5,
    totalCostRate: 5.23,
    info: '',
    updatedAt: '2026-12-01',
    ...overrides,
  };
}

describe('loanSchedule', () => {
  it('matches the plain annuity when the rate never changes', () => {
    const schedule = loanSchedule(100000, 5, 60);
    expect(schedule?.firstPayment).toBeCloseTo(loanMonthlyPayment(100000, 5, 60) ?? 0, 6);
    expect(schedule?.laterPayment).toBeNull();
    expect(schedule?.totalPaid).toBeCloseTo((loanMonthlyPayment(100000, 5, 60) ?? 0) * 60, 4);
  });

  it('applies a new rate to the balance left after the fixed period', () => {
    const schedule = loanSchedule(100000, 4, 120, { afterMonths: 60, ratePercent: 8 });
    expect(schedule?.firstMonths).toBe(60);
    expect(schedule?.laterPayment).toBeGreaterThan(schedule?.firstPayment ?? Infinity);
    expect(schedule?.totalPaid).toBeGreaterThan(loanSchedule(100000, 4, 120)?.totalPaid ?? Infinity);
  });

  it('applies the new rate from the first payment when afterMonths is 0', () => {
    const schedule = loanSchedule(100000, 4, 120, { afterMonths: 0, ratePercent: 8 });
    expect(schedule?.firstPayment).toBeCloseTo(loanMonthlyPayment(100000, 8, 120) ?? 0, 6);
  });

  it('ignores a change that starts after the loan has ended', () => {
    expect(loanSchedule(100000, 4, 24, { afterMonths: 60, ratePercent: 9 })?.laterPayment).toBeNull();
  });

  it('returns null for invalid input', () => {
    expect(loanSchedule(0, 4, 24)).toBeNull();
    expect(loanSchedule(1000, 4, 0)).toBeNull();
  });
});

describe('loanHiddenCostShare', () => {
  it('is a few percent of the loan for a fixed loan whose СВТ is above its rate', () => {
    expect(loanHiddenCostShare(4.5, 5.23, 84)).toBeCloseTo(0.02, 2);
    expect(loanHiddenCostShare(5.3, 5.52, 95)).toBeCloseTo(0.0031, 3);
  });

  it('is large for a short expensive loan', () => {
    expect(loanHiddenCostShare(9, 31.99, 12)).toBeCloseTo(0.094, 2);
  });

  it('is 0 when СВТ adds nothing to the nominal rate', () => {
    expect(loanHiddenCostShare(5, 5, 60)).toBe(0);
  });

  it('is smaller once the later, higher rate is part of the schedule', () => {
    const naive = loanHiddenCostShare(4, 5.73, 240) ?? 0;
    const aware = loanHiddenCostShare(4, 5.73, 240, { afterMonths: 60, ratePercent: 6.25 }) ?? 0;
    expect(aware).toBeLessThan(naive);
  });

  it('returns null for no СВТ', () => {
    expect(loanHiddenCostShare(4, 0, 60)).toBeNull();
  });
});

describe('plannedRateChange', () => {
  it('needs a combined loan with both the fixed period and the follow-up rate in its text', () => {
    const info = 'СУПЕР СТАНБЕН; 2,90% фиксна во првите 5 години; 4,896% (6м ЕУРИБОР + 2,30 процентни поени) годишна, променлива по истекот на првите 5 години.';
    expect(plannedRateChange({ rateType: 'Комбинирана', info })).toEqual({ afterMonths: 60, ratePercent: 4.896 });
    expect(plannedRateChange({ rateType: 'Фиксна', info })).toBeNull();
    expect(plannedRateChange({ rateType: 'Комбинирана', info: 'Потоа променлива стапка 6.25%' })).toBeNull();
  });
});

describe('estimateLoan', () => {
  it('adds the hidden cost to the nominal total of a fixed loan', () => {
    const estimate = estimateLoan(loan({}), 100000, 84);
    expect(estimate?.basis).toBe('fees');
    expect(estimate?.hidden).toBeCloseTo(2000, -2);
    expect(estimate?.totalReal).toBeCloseTo((estimate?.totalNominal ?? 0) + (estimate?.hidden ?? 0), 6);
  });

  it('scales the hidden cost with the amount', () => {
    const small = estimateLoan(loan({}), 50000, 84);
    const big = estimateLoan(loan({}), 100000, 84);
    expect(big?.hidden).toBeCloseTo((small?.hidden ?? 0) * 2, 6);
  });

  it('falls back to the СВТ total for a combined loan whose text is unclear', () => {
    const estimate = estimateLoan(loan({ rateType: 'Комбинирана', info: 'Потоа променлива стапка 6.25%', termMonths: 240 }), 100000, 240);
    expect(estimate?.basis).toBe('svt');
    expect(estimate?.hidden).toBeNull();
    expect(estimate?.totalReal).toBeGreaterThan(estimate?.totalNominal ?? Infinity);
  });

  it('separates the fees from the later rate when the text names both', () => {
    const info = '2,90% фиксна во првите 5 години; 4,896% (6м ЕУРИБОР + 2,30 процентни поени, не пониска од 4,50%) годишна, променлива по истекот на првите 5 години.';
    const estimate = estimateLoan(loan({ rateType: 'Комбинирана', info, nominalRate: 2.9, totalCostRate: 4.1, termMonths: 240 }), 100000, 240);
    expect(estimate?.basis).toBe('fees');
    expect(estimate?.laterPayment).not.toBeNull();
  });

  it('shows only nominal figures when СВТ is not usable', () => {
    const estimate = estimateLoan(loan({ totalCostRate: 0 }), 100000, 84);
    expect(estimate?.basis).toBe('nominal');
    expect(estimate?.totalReal).toBeNull();
  });

  it('flags a term far from the one the СВТ is published for', () => {
    expect(estimateLoan(loan({ termMonths: 84 }), 100000, 12)?.termDiffers).toBe(true);
    expect(estimateLoan(loan({ termMonths: 84 }), 100000, 96)?.termDiffers).toBe(false);
  });

  it('returns null for an invalid amount or term', () => {
    expect(estimateLoan(loan({}), 0, 12)).toBeNull();
    expect(estimateLoan(loan({}), 1000, 0)).toBeNull();
  });
});
