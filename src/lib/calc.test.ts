import {
  depositGrowth,
  depositInterest,
  loanMonthlyPayment,
  loanPrincipalForPayment,
  loanTotalCostRepaid,
  loanTotalInterest,
  loanTotalPaid,
  repaymentMultiple,
} from './calc';

describe('depositInterest', () => {
  it('uses simple interest over the term', () => {
    expect(depositInterest(100000, 3.1, 12)).toBeCloseTo(3100, 6);
    expect(depositInterest(100000, 3, 6)).toBeCloseTo(1500, 6);
  });

  it('returns null for invalid input', () => {
    expect(depositInterest(0, 3, 12)).toBeNull();
    expect(depositInterest(-5, 3, 12)).toBeNull();
    expect(depositInterest(1000, -1, 12)).toBeNull();
    expect(depositInterest(1000, 3, 0)).toBeNull();
    expect(depositInterest(NaN, 3, 12)).toBeNull();
    expect(depositInterest(1000, 3, Infinity)).toBeNull();
  });

  it('gives 0 for a 0% rate', () => {
    expect(depositInterest(1000, 0, 12)).toBe(0);
  });
});

describe('loan calculations', () => {
  // 300.000 at 6% for 60 months: standard annuity, about 5.799,84 per month.
  it('matches a known annuity', () => {
    expect(loanMonthlyPayment(300000, 6, 60)).toBeCloseTo(5799.84, 2);
    expect(loanTotalPaid(300000, 6, 60)).toBeCloseTo(347990.4, 0);
    expect(loanTotalInterest(300000, 6, 60)).toBeCloseTo(47990.4, 0);
  });

  it('splits evenly at 0%', () => {
    expect(loanMonthlyPayment(12000, 0, 12)).toBe(1000);
    expect(loanTotalPaid(12000, 0, 12)).toBeCloseTo(12000, 6);
    expect(loanTotalInterest(12000, 0, 12)).toBeCloseTo(0, 6);
  });

  it('returns null for invalid input', () => {
    expect(loanMonthlyPayment(0, 5, 12)).toBeNull();
    expect(loanMonthlyPayment(1000, 5, 0)).toBeNull();
    expect(loanMonthlyPayment(1000, -5, 12)).toBeNull();
    expect(loanMonthlyPayment(NaN, 5, 12)).toBeNull();
    expect(loanTotalPaid(1000, 5, -3)).toBeNull();
    expect(loanTotalInterest(-1000, 5, 12)).toBeNull();
  });
});

describe('loanPrincipalForPayment', () => {
  it('lends about 517.000 for 10.000 a month at 6% over 60 months', () => {
    expect(loanPrincipalForPayment(10000, 6, 60)).toBeCloseTo(517255.61, 2);
  });

  it('is the exact inverse of loanMonthlyPayment', () => {
    for (const [principal, rate, months] of [
      [300000, 6, 60],
      [50000, 0, 12],
      [3000000, 4.35, 360],
      [120000, 11.9, 24],
    ]) {
      const payment = loanMonthlyPayment(principal, rate, months)!;
      expect(loanPrincipalForPayment(payment, rate, months)).toBeCloseTo(principal, 4);
    }
  });

  it('multiplies the payment by the term at 0%', () => {
    expect(loanPrincipalForPayment(1000, 0, 12)).toBe(12000);
  });

  it('returns null for invalid input', () => {
    expect(loanPrincipalForPayment(0, 6, 60)).toBeNull();
    expect(loanPrincipalForPayment(-1, 6, 60)).toBeNull();
    expect(loanPrincipalForPayment(1000, -1, 60)).toBeNull();
    expect(loanPrincipalForPayment(1000, 6, 0)).toBeNull();
    expect(loanPrincipalForPayment(NaN, 6, 60)).toBeNull();
  });
});

describe('depositGrowth', () => {
  it('has one point per month up to 12 months', () => {
    const points = depositGrowth(100000, 3, 6);
    expect(points?.map((p) => p.month)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(points?.[0].interest).toBeCloseTo(250, 6);
  });

  it('has at most 12 evenly spaced points for longer terms', () => {
    const points = depositGrowth(100000, 3, 24);
    expect(points?.map((p) => p.month)).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]);
  });

  it('ends exactly on the final month, also when the term does not divide by 12', () => {
    const points = depositGrowth(100000, 3, 30);
    expect(points).toHaveLength(12);
    expect(points?.[11].month).toBe(30);
    const months = points?.map((p) => p.month) ?? [];
    expect(months).toEqual([...months].sort((a, b) => a - b));
  });

  it('matches depositInterest at the end and keeps the principal', () => {
    const points = depositGrowth(50000, 4.5, 36);
    const last = points?.[points.length - 1];
    expect(last?.interest).toBeCloseTo(depositInterest(50000, 4.5, 36) ?? NaN, 6);
    expect(last?.principal).toBe(50000);
  });

  it('returns null for invalid input', () => {
    expect(depositGrowth(0, 3, 12)).toBeNull();
    expect(depositGrowth(1000, -1, 12)).toBeNull();
    expect(depositGrowth(1000, 3, 0)).toBeNull();
    expect(depositGrowth(NaN, 3, 12)).toBeNull();
  });
});

describe('loanTotalCostRepaid', () => {
  it('repays a little less at 7% СВТ than at 7% nominal, because СВТ is an effective annual rate', () => {
    const atTotalCost = loanTotalCostRepaid(300000, 7, 60);
    const atNominal = loanTotalPaid(300000, 7, 60);
    expect(atTotalCost).not.toBeNull();
    expect(atTotalCost!).toBeLessThan(atNominal!);
    expect(atTotalCost!).toBeGreaterThan(300000);
  });

  it('matches a monthly annuity at (1 + СВТ)^(1/12) − 1', () => {
    const r = Math.pow(1.12, 1 / 12) - 1;
    const expected = ((100000 * r) / (1 - Math.pow(1 + r, -12))) * 12;
    expect(loanTotalCostRepaid(100000, 12, 12)).toBeCloseTo(expected, 6);
  });

  it('gives back the principal at 0% and null for invalid input', () => {
    expect(loanTotalCostRepaid(1000, 0, 12)).toBe(1000);
    expect(loanTotalCostRepaid(0, 7, 12)).toBeNull();
    expect(loanTotalCostRepaid(1000, 7, 0)).toBeNull();
  });
});

describe('repaymentMultiple', () => {
  it('divides the repaid amount by the principal', () => {
    expect(repaymentMultiple(300000, 412000)).toBeCloseTo(1.3733, 4);
  });

  it('returns null when there is nothing to divide', () => {
    expect(repaymentMultiple(300000, null)).toBeNull();
    expect(repaymentMultiple(0, 1000)).toBeNull();
  });
});
