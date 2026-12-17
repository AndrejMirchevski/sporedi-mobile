import type { Deposit, Loan } from '@/domain/types';

import { bestLines, depositLines, loanLines } from './compareCalc';
import { bestIndexes, depositRows, isDeposit, isLoan, loanRows } from './compareRows';

function deposit(id: string, overrides: Partial<Deposit> = {}): Deposit {
  return {
    id,
    bankId: null,
    bankName: `Банка ${id}`,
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

function loan(id: string, overrides: Partial<Loan> = {}): Loan {
  return {
    id,
    bankId: null,
    bankName: `Банка ${id}`,
    loanType: 'Потрошувачки',
    incomeType: 'Плата',
    rateType: 'Фиксна',
    currency: 'MKD',
    fxClause: false,
    secured: false,
    maxAmount: 500000,
    termMonths: 60,
    nominalRate: 6,
    totalCostRate: 7,
    info: '',
    updatedAt: '2026-12-16T00:00:00',
    ...overrides,
  };
}

describe('bestIndexes', () => {
  it('picks the highest or the lowest value', () => {
    expect(bestIndexes([3, 4.5, 2], 'max')).toEqual([1]);
    expect(bestIndexes([3, 4.5, 2], 'min')).toEqual([2]);
  });

  it('marks every tied best value', () => {
    expect(bestIndexes([4, 4, 2], 'max')).toEqual([0, 1]);
  });

  it('ignores zero and null, which mean unknown', () => {
    expect(bestIndexes([0, 5, 6], 'min')).toEqual([1]);
    expect(bestIndexes([null, 5, 6], 'max')).toEqual([2]);
  });

  it('marks nothing with fewer than two known values or when all are equal', () => {
    expect(bestIndexes([0, 5], 'min')).toEqual([]);
    expect(bestIndexes([5, 5, 5], 'max')).toEqual([]);
  });
});

describe('type guards', () => {
  it('tell deposits and loans apart', () => {
    expect(isDeposit(deposit('a'))).toBe(true);
    expect(isLoan(deposit('a'))).toBe(false);
    expect(isLoan(loan('a'))).toBe(true);
    expect(isDeposit(loan('a'))).toBe(false);
  });
});

describe('depositRows', () => {
  it('marks only the highest rate and formats the cells', () => {
    const rows = depositRows([deposit('a', { nominalRate: 3.1 }), deposit('b', { nominalRate: 2.6, termMonths: null, isSight: true })]);
    expect(rows[0].cells).toEqual([
      { text: '3,10%', best: true },
      { text: '2,60%', best: false },
    ]);
    expect(rows.slice(1).every((r) => r.cells.every((c) => !c.best))).toBe(true);
    expect(rows[1].cells[1].text).toBe('По видување');
  });
});

describe('loanRows', () => {
  it('marks the lowest rate, the lowest СВТ and the highest maximum amount', () => {
    const rows = loanRows([
      loan('a', { nominalRate: 5, totalCostRate: 8, maxAmount: 300000 }),
      loan('b', { nominalRate: 6, totalCostRate: 7, maxAmount: 900000 }),
    ]);
    expect(rows[0].cells.map((c) => c.best)).toEqual([true, false]);
    expect(rows[1].cells.map((c) => c.best)).toEqual([false, true]);
    expect(rows[2].cells.map((c) => c.best)).toEqual([false, true]);
  });

  it('shows an unknown СВТ as a dash and never marks it', () => {
    const rows = loanRows([loan('a', { totalCostRate: 0 }), loan('b', { totalCostRate: 7 })]);
    expect(rows[1].cells.map((c) => c.text)).toEqual(['—', '7,00%']);
    expect(rows[1].cells.map((c) => c.best)).toEqual([false, false]);
  });
});

describe('loanRows with an impossible СВТ', () => {
  it('shows a СВТ lower than the nominal rate but never marks it', () => {
    const rows = loanRows([
      loan('bad', { nominalRate: 5, totalCostRate: 0.28 }),
      loan('b', { nominalRate: 6, totalCostRate: 8 }),
      loan('c', { nominalRate: 6, totalCostRate: 7 }),
    ]);
    expect(rows[1].cells.map((c) => c.text)).toEqual(['0,28%', '8,00%', '7,00%']);
    expect(rows[1].cells.map((c) => c.best)).toEqual([false, false, true]);
  });

  it('marks nothing when only one СВТ is trustworthy', () => {
    const rows = loanRows([loan('bad', { nominalRate: 5, totalCostRate: 0.28 }), loan('b', { totalCostRate: 7 })]);
    expect(rows[1].cells.map((c) => c.best)).toEqual([false, false]);
  });
});

describe('calculator lines', () => {
  it('estimates deposits for the same amount and period', () => {
    const lines = depositLines([deposit('a', { nominalRate: 3 }), deposit('b', { nominalRate: 2 })], 100000, 12);
    expect(lines[0].main).toBeCloseTo(3000);
    expect(lines[0].total).toBeCloseTo(103000);
    expect(bestLines('deposit', lines)).toEqual([0]);
  });

  it('gives no result below a deposit minimum', () => {
    const [line] = depositLines([deposit('a', { minAmount: 50000 })], 10000, 12);
    expect(line).toMatchObject({ main: null, total: null, range: 'below' });
  });

  it('gives no result above a loan maximum and picks the lowest total paid', () => {
    const lines = loanLines(
      [loan('a', { nominalRate: 5 }), loan('b', { nominalRate: 8 }), loan('c', { maxAmount: 100000 })],
      300000,
      24,
    );
    expect(lines[2]).toMatchObject({ main: null, total: null, range: 'above' });
    expect(bestLines('loan', lines)).toEqual([0]);
  });
});
