import type { Deposit } from '@/domain/types';

import {
  DEFAULT_DEPOSIT_SORT,
  DEFAULT_LOAN_SORT,
  DEPOSIT_SORT_ORDERS,
  LOAN_SORT_ORDERS,
  sortBy,
} from './sort';

function deposit(bankName: string, nominalRate: number, termMonths: number | null): Deposit {
  return {
    id: `${bankName}-${nominalRate}-${termMonths}`,
    bankId: null,
    bankName,
    currency: 'MKD',
    termMonths,
    isSight: termMonths === null,
    minAmount: null,
    rateType: 'Фиксна',
    nominalRate,
    info: '',
    updatedAt: '2026-12-16T10:00:00',
  };
}

const rates = (list: Deposit[]) => list.map((d) => d.nominalRate);
const banks = (list: Deposit[]) => list.map((d) => d.bankName);

describe('sortBy', () => {
  it('sorts numbers numerically in both orders', () => {
    const list = [deposit('А', 10, 1), deposit('Б', 9, 1), deposit('В', 100, 1)];
    expect(rates(sortBy(list, 'nominalRate', 'asc'))).toEqual([9, 10, 100]);
    expect(rates(sortBy(list, 'nominalRate', 'desc'))).toEqual([100, 10, 9]);
  });

  it('sorts Cyrillic text with the Macedonian collation', () => {
    const list = [deposit('Шпаркасе', 1, 1), deposit('Стопанска', 1, 1), deposit('Алфа', 1, 1)];
    expect(banks(sortBy(list, 'bankName', 'asc'))).toEqual(['Алфа', 'Стопанска', 'Шпаркасе']);
    expect(banks(sortBy(list, 'bankName', 'desc'))).toEqual(['Шпаркасе', 'Стопанска', 'Алфа']);
  });

  it('puts null values last in both orders', () => {
    const list = [deposit('А', 1, null), deposit('Б', 1, 12), deposit('В', 1, 3)];
    expect(sortBy(list, 'termMonths', 'asc').map((d) => d.termMonths)).toEqual([3, 12, null]);
    expect(sortBy(list, 'termMonths', 'desc').map((d) => d.termMonths)).toEqual([12, 3, null]);
  });

  it('breaks ties by bank name, also when descending', () => {
    const list = [deposit('Б', 3, 1), deposit('А', 3, 1), deposit('В', 3, 1)];
    expect(banks(sortBy(list, 'nominalRate', 'asc'))).toEqual(['А', 'Б', 'В']);
    expect(banks(sortBy(list, 'nominalRate', 'desc'))).toEqual(['А', 'Б', 'В']);
  });

  it('orders missing values by bank name among themselves', () => {
    const list = [deposit('Б', 1, null), deposit('А', 1, null)];
    expect(banks(sortBy(list, 'termMonths', 'asc'))).toEqual(['А', 'Б']);
  });

  it('returns a new array and leaves the input unchanged', () => {
    const list = [deposit('А', 1, 1), deposit('Б', 2, 1)];
    const sorted = sortBy(list, 'nominalRate', 'desc');
    expect(sorted).not.toBe(list);
    expect(rates(list)).toEqual([1, 2]);
  });
});

describe('default sorts', () => {
  it('match the T09 spec', () => {
    expect(DEFAULT_DEPOSIT_SORT).toEqual({ key: 'nominalRate', order: 'desc' });
    expect(DEFAULT_LOAN_SORT).toEqual({ key: 'nominalRate', order: 'asc' });
    expect(DEPOSIT_SORT_ORDERS).toEqual({
      nominalRate: 'desc',
      bankName: 'asc',
      minAmount: 'asc',
      termMonths: 'asc',
    });
    expect(LOAN_SORT_ORDERS).toEqual({
      nominalRate: 'asc',
      totalCostRate: 'asc',
      maxAmount: 'desc',
      termMonths: 'asc',
    });
  });
});
