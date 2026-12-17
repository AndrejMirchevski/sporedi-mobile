import type { Deposit, Loan } from '@/domain/types';

import { bestDeposit, cheapestLoan, latestUpdate } from './highlights';

function deposit(id: string, nominalRate: number, currency = 'MKD'): Deposit {
  return {
    id,
    bankId: null,
    bankName: id,
    currency,
    termMonths: 12,
    isSight: false,
    minAmount: null,
    rateType: 'Фиксна',
    nominalRate,
    info: '',
    updatedAt: '2026-12-01T00:00:00',
  };
}

function loan(id: string, totalCostRate: number): Loan {
  return {
    id,
    bankId: null,
    bankName: id,
    loanType: 'Потрошувачки',
    incomeType: '',
    rateType: 'Фиксна',
    currency: 'MKD',
    fxClause: false,
    secured: false,
    maxAmount: null,
    termMonths: 60,
    nominalRate: 5,
    totalCostRate,
    info: '',
    updatedAt: '2026-12-01T00:00:00',
  };
}

describe('bestDeposit', () => {
  it('takes the highest rate among denar deposits only', () => {
    const best = bestDeposit([deposit('a', 3), deposit('b', 4.5), deposit('eur', 9, 'EUR'), deposit('c', 4)]);
    expect(best?.id).toBe('b');
  });

  it('ignores a rate of 0 and gives undefined when nothing qualifies', () => {
    expect(bestDeposit([deposit('a', 0), deposit('eur', 5, 'EUR')])).toBeUndefined();
    expect(bestDeposit([])).toBeUndefined();
  });
});

describe('cheapestLoan', () => {
  it('takes the lowest СВТ and ignores 0 (not given)', () => {
    expect(cheapestLoan([loan('a', 0), loan('b', 7.2), loan('c', 6.1)])?.id).toBe('c');
  });

  it('ignores a СВТ lower than the nominal rate', () => {
    expect(cheapestLoan([{ ...loan('bad', 0.28), nominalRate: 5 }, loan('ok', 6.1)])?.id).toBe('ok');
    expect(cheapestLoan([{ ...loan('bad', 0.28), nominalRate: 5 }])).toBeUndefined();
  });

  it('gives undefined when every СВТ is 0 or there are no loans', () => {
    expect(cheapestLoan([loan('a', 0)])).toBeUndefined();
    expect(cheapestLoan([])).toBeUndefined();
  });
});

describe('latestUpdate', () => {
  it('returns the newest date, or undefined for no offers', () => {
    expect(latestUpdate([{ updatedAt: '2026-12-01T10:00:00' }, { updatedAt: '2026-12-16T08:00:00' }])).toBe(
      '2026-12-16T08:00:00',
    );
    expect(latestUpdate([])).toBeUndefined();
  });
});
