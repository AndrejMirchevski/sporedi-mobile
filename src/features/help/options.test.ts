import type { Deposit, Loan } from '@/domain/types';

import { depositNeedsOf, loanNeedsOf } from './needs';
import {
  currenciesOf,
  depositsFor,
  depositTermsOf,
  loansFor,
  loanTermsOf,
  loanTypesOf,
  quickAmounts,
  rateTypesOf,
} from './options';

let counter = 0;

function deposit(overrides: Partial<Deposit> = {}): Deposit {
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

function loan(overrides: Partial<Loan> = {}): Loan {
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

describe('help options', () => {
  it('lists currencies once, MKD, EUR, USD first, then A→Z', () => {
    const offers = ['CHF', 'USD', 'MKD', 'EUR', 'AUD', 'MKD'].map((currency) => deposit({ currency }));
    expect(currenciesOf(offers)).toEqual(['MKD', 'EUR', 'USD', 'AUD', 'CHF']);
  });

  it('lists fixed deposit terms once, shortest first, without sight deposits', () => {
    const list = [
      deposit({ termMonths: 24 }),
      deposit({ termMonths: 3 }),
      deposit({ termMonths: 24 }),
      deposit({ termMonths: null, isSight: true }),
    ];
    expect(depositTermsOf(list)).toEqual([3, 24]);
  });

  it('keeps deposits in the currency that this amount can open', () => {
    const open = deposit({ id: 'open', minAmount: null });
    const low = deposit({ id: 'low', minAmount: 100000 });
    const high = deposit({ id: 'high', minAmount: 500000 });
    const eur = deposit({ id: 'eur', currency: 'EUR' });
    const ids = depositsFor([open, low, high, eur], 'MKD', 300000).map((d) => d.id);
    expect(ids).toEqual(['open', 'low']);
    expect(depositsFor([open, low, high, eur], 'MKD')).toHaveLength(3);
  });

  it('keeps loans of the type and currency that lend at least the amount', () => {
    const any = loan({ id: 'any', maxAmount: null });
    const big = loan({ id: 'big', maxAmount: 5000000 });
    const small = loan({ id: 'small', maxAmount: 100000 });
    const other = loan({ id: 'other', loanType: 'Потрошувачки' });
    const eur = loan({ id: 'eur', currency: 'EUR' });
    const all = [any, big, small, other, eur];
    expect(loansFor(all, 'Станбени', 'MKD', 300000).map((l) => l.id)).toEqual(['any', 'big']);
    expect(loansFor(all, 'Станбени').map((l) => l.id)).toEqual(['any', 'big', 'small', 'eur']);
  });

  it('lists loan types, loan terms and rate types once, sorted', () => {
    const list = [
      loan({ loanType: 'Станбени', termMonths: 240, rateType: 'Променлива' }),
      loan({ loanType: 'Потрошувачки', termMonths: 60, rateType: 'Фиксна' }),
      loan({ loanType: 'Станбени', termMonths: 60, rateType: ' ' }),
      loan({ termMonths: null }),
    ];
    expect(loanTypesOf(list)).toEqual(['Потрошувачки', 'Станбени']);
    expect(loanTermsOf(list)).toEqual([60, 240]);
    expect(rateTypesOf(list)).toEqual(['Променлива', 'Фиксна']);
  });

  it('offers bigger quick amounts in denars than in other currencies', () => {
    expect(quickAmounts('deposit', 'MKD')).toContain(300000);
    expect(Math.max(...quickAmounts('deposit', 'EUR'))).toBeLessThan(Math.max(...quickAmounts('deposit', 'MKD')));
    expect(quickAmounts('loan', 'MKD')).toContain(300000);
  });
});

describe('help needs', () => {
  it('builds deposit needs only when currency, amount and term are answered', () => {
    expect(depositNeedsOf({ currency: 'MKD', amount: 300000 })).toBeNull();
    expect(depositNeedsOf({ currency: 'MKD', amount: 300000, months: 12, maxMonths: 24 })).toEqual({
      currency: 'MKD',
      amount: 300000,
      months: 12,
      maxMonths: undefined,
      rateType: undefined,
    });
    expect(depositNeedsOf({ currency: 'MKD', amount: 1, months: null, maxMonths: 24, rateType: 'Фиксна' })).toEqual({
      currency: 'MKD',
      amount: 1,
      months: null,
      maxMonths: 24,
      rateType: 'Фиксна',
    });
  });

  it('builds loan needs only with an exact term', () => {
    const base = { loanType: 'Станбени', currency: 'MKD', amount: 300000 };
    expect(loanNeedsOf({ ...base, months: null })).toBeNull();
    expect(loanNeedsOf({ ...base, months: 120 })).toEqual({ ...base, months: 120, rateType: undefined });
  });
});
