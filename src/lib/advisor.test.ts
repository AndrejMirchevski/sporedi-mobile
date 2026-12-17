import type { Deposit, Loan } from '@/domain/types';

import { recommendDeposits, recommendLoans, type DepositNeeds, type LoanNeeds } from './advisor';
import { depositInterest, loanMonthlyPayment } from './calc';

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

const depositNeeds: DepositNeeds = { currency: 'MKD', amount: 300000, months: 12 };
const loanNeeds: LoanNeeds = { loanType: 'Станбени', currency: 'MKD', amount: 3000000, months: 120 };

const ids = (picks: { offer: { id: string } }[]) => picks.map((pick) => pick.offer.id);

describe('recommendDeposits', () => {
  it('keeps only the currency and exact term, best rate first', () => {
    const low = deposit({ id: 'low', nominalRate: 2 });
    const high = deposit({ id: 'high', nominalRate: 3.5 });
    const eur = deposit({ id: 'eur', currency: 'EUR', nominalRate: 9 });
    const sixMonths = deposit({ id: 'six', termMonths: 6, nominalRate: 9 });
    expect(ids(recommendDeposits([low, eur, sixMonths, high], depositNeeds))).toEqual(['high', 'low']);
  });

  it('skips deposits whose minimum amount is above the amount, keeps unknown minimums', () => {
    const tooBig = deposit({ id: 'big', minAmount: 500000, nominalRate: 5 });
    const exact = deposit({ id: 'exact', minAmount: 300000, nominalRate: 4 });
    const unknown = deposit({ id: 'unknown', minAmount: null, nominalRate: 3 });
    expect(ids(recommendDeposits([tooBig, exact, unknown], depositNeeds))).toEqual(['exact', 'unknown']);
  });

  it('gives sight deposits only for months 0, and never mixes them into fixed terms', () => {
    const sight = deposit({ id: 'sight', isSight: true, termMonths: null, nominalRate: 0.5 });
    const fixed = deposit({ id: 'fixed', nominalRate: 3 });
    expect(ids(recommendDeposits([sight, fixed], { ...depositNeeds, months: 0 }))).toEqual(['sight']);
    expect(ids(recommendDeposits([sight, fixed], depositNeeds))).toEqual(['fixed']);
  });

  it('estimates a sight deposit for 12 months', () => {
    const sight = deposit({ isSight: true, termMonths: null, nominalRate: 0.5 });
    const [pick] = recommendDeposits([sight], { ...depositNeeds, months: 0 });
    expect(pick.earned).toBeCloseTo(1500, 6);
  });

  it('"не знам" (months null) takes any fixed term up to maxMonths and excludes sight deposits', () => {
    const sight = deposit({ id: 'sight', isSight: true, termMonths: null, nominalRate: 9 });
    const short = deposit({ id: 'short', termMonths: 6, nominalRate: 2 });
    const medium = deposit({ id: 'medium', termMonths: 24, nominalRate: 4 });
    const long = deposit({ id: 'long', termMonths: 36, nominalRate: 5 });
    const needs: DepositNeeds = { ...depositNeeds, months: null, maxMonths: 24 };
    expect(ids(recommendDeposits([sight, short, medium, long], needs))).toEqual(['medium', 'short']);
    expect(ids(recommendDeposits([sight, long], { ...depositNeeds, months: null }))).toEqual(['long']);
  });

  it('filters by rate type, ignoring case and spacing', () => {
    const fixed = deposit({ id: 'fixed', rateType: 'Фиксна', nominalRate: 3 });
    const variable = deposit({ id: 'variable', rateType: 'Варијабилна', nominalRate: 4 });
    expect(ids(recommendDeposits([fixed, variable], { ...depositNeeds, rateType: ' фиксна ' }))).toEqual(['fixed']);
  });

  it('shows one offer per bank, the best one', () => {
    const worse = deposit({ id: 'worse', bankName: 'Банка А', nominalRate: 2 });
    const better = deposit({ id: 'better', bankName: 'Банка А', nominalRate: 3 });
    const other = deposit({ id: 'other', bankName: 'Банка Б', nominalRate: 1 });
    expect(ids(recommendDeposits([worse, better, other], depositNeeds))).toEqual(['better', 'other']);
  });

  it('respects the limit (default 3)', () => {
    const offers = [5, 4, 3, 2].map((nominalRate) => deposit({ nominalRate }));
    expect(recommendDeposits(offers, depositNeeds)).toHaveLength(3);
    expect(recommendDeposits(offers, depositNeeds, 2)).toHaveLength(2);
    expect(recommendDeposits(offers, depositNeeds, 0)).toEqual([]);
  });

  it('breaks rate ties by bank name', () => {
    const b = deposit({ id: 'b', bankName: 'Бета', nominalRate: 3 });
    const a = deposit({ id: 'a', bankName: 'Алфа', nominalRate: 3 });
    expect(ids(recommendDeposits([b, a], depositNeeds))).toEqual(['a', 'b']);
  });

  it('adds the estimate from calc.ts', () => {
    const offer = deposit({ nominalRate: 3.1 });
    const [pick] = recommendDeposits([offer], depositNeeds);
    expect(pick.earned).toBeCloseTo(depositInterest(300000, 3.1, 12) as number, 6);
    expect(pick.total).toBeCloseTo(300000 + (pick.earned as number), 6);
  });

  it('returns nothing when nothing fits or the amount is invalid', () => {
    const offer = deposit();
    expect(recommendDeposits([offer], { ...depositNeeds, currency: 'USD' })).toEqual([]);
    expect(recommendDeposits([offer], { ...depositNeeds, amount: 0 })).toEqual([]);
    expect(recommendDeposits([offer], { ...depositNeeds, amount: NaN })).toEqual([]);
    expect(recommendDeposits([], depositNeeds)).toEqual([]);
  });

  it('does not change the input list', () => {
    const offers = [deposit({ nominalRate: 1 }), deposit({ nominalRate: 2 })];
    const copy = [...offers];
    recommendDeposits(offers, depositNeeds);
    expect(offers).toEqual(copy);
  });
});

describe('recommendLoans', () => {
  it('keeps the loan type, currency and exact term', () => {
    const match = loan({ id: 'match' });
    const consumer = loan({ id: 'consumer', loanType: 'Потрошувачки-наменски' });
    const eur = loan({ id: 'eur', currency: 'EUR' });
    const longer = loan({ id: 'longer', termMonths: 240 });
    const unknownTerm = loan({ id: 'unknown', termMonths: null });
    expect(ids(recommendLoans([match, consumer, eur, longer, unknownTerm], loanNeeds))).toEqual(['match']);
  });

  it('keeps loans whose maximum amount is enough or unknown', () => {
    const small = loan({ id: 'small', maxAmount: 1000000 });
    const enough = loan({ id: 'enough', maxAmount: 3000000, totalCostRate: 7 });
    const unknown = loan({ id: 'unknown', maxAmount: null, totalCostRate: 8 });
    expect(ids(recommendLoans([small, enough, unknown], loanNeeds))).toEqual(['enough', 'unknown']);
  });

  it('ranks by lowest СВТ, then nominal rate, then bank name', () => {
    const cheap = loan({ id: 'cheap', nominalRate: 5, totalCostRate: 5.5 });
    const dear = loan({ id: 'dear', nominalRate: 4, totalCostRate: 7 });
    const tieLowNominal = loan({ id: 'tieLow', nominalRate: 4, totalCostRate: 6 });
    const tieHighNominal = loan({ id: 'tieHigh', nominalRate: 5, totalCostRate: 6 });
    expect(ids(recommendLoans([dear, tieHighNominal, cheap, tieLowNominal], loanNeeds, 4))).toEqual([
      'cheap',
      'tieLow',
      'tieHigh',
      'dear',
    ]);
    const b = loan({ id: 'b', bankName: 'Бета', nominalRate: 5, totalCostRate: 6 });
    const a = loan({ id: 'a', bankName: 'Алфа', nominalRate: 5, totalCostRate: 6 });
    expect(ids(recommendLoans([b, a], loanNeeds))).toEqual(['a', 'b']);
  });

  it('puts an unreliable СВТ (0, or below the nominal rate) after every reliable one', () => {
    const notGiven = loan({ id: 'zero', nominalRate: 3, totalCostRate: 0 });
    const impossible = loan({ id: 'low', nominalRate: 4.5, totalCostRate: 0.28 });
    const reliable = loan({ id: 'ok', nominalRate: 6, totalCostRate: 8 });
    expect(ids(recommendLoans([notGiven, impossible, reliable], loanNeeds))).toEqual(['ok', 'zero', 'low']);
  });

  it('filters by rate type', () => {
    const fixed = loan({ id: 'fixed', rateType: 'Фиксна' });
    const variable = loan({ id: 'variable', rateType: 'Варијабилна' });
    expect(ids(recommendLoans([fixed, variable], { ...loanNeeds, rateType: 'Варијабилна' }))).toEqual(['variable']);
  });

  it('shows one loan per bank and respects the limit', () => {
    const best = loan({ id: 'best', bankName: 'Банка А', totalCostRate: 5.5 });
    const worse = loan({ id: 'worse', bankName: 'Банка А', totalCostRate: 6.5 });
    const others = ['Б', 'В', 'Г'].map((name, index) =>
      loan({ bankName: `Банка ${name}`, totalCostRate: 7 + index }),
    );
    const picks = recommendLoans([worse, best, ...others], loanNeeds);
    expect(picks).toHaveLength(3);
    expect(picks[0].offer.id).toBe('best');
    expect(picks.map((pick) => pick.offer.id)).not.toContain('worse');
  });

  it('adds estimates from the nominal rate, the amount and the term', () => {
    const [pick] = recommendLoans([loan({ nominalRate: 6 })], { ...loanNeeds, amount: 300000, months: 120 });
    expect(pick.monthly).toBeCloseTo(loanMonthlyPayment(300000, 6, 120) as number, 6);
    expect(pick.totalPaid).toBeCloseTo((pick.monthly as number) * 120, 6);
    expect(pick.totalInterest).toBeCloseTo((pick.totalPaid as number) - 300000, 6);
  });

  it('returns nothing when nothing fits or the amount is invalid', () => {
    const offer = loan();
    expect(recommendLoans([offer], { ...loanNeeds, loanType: 'Друг' })).toEqual([]);
    expect(recommendLoans([offer], { ...loanNeeds, amount: -1 })).toEqual([]);
    expect(recommendLoans([], loanNeeds)).toEqual([]);
  });

  it('does not change the input list', () => {
    const offers = [loan({ totalCostRate: 9 }), loan({ totalCostRate: 6 })];
    const copy = [...offers];
    recommendLoans(offers, loanNeeds);
    expect(offers).toEqual(copy);
  });
});
