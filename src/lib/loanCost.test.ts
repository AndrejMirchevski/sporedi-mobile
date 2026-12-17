import { reliableTotalCostRate } from './loanCost';

describe('reliableTotalCostRate', () => {
  it('gives the СВТ when it is at least the nominal rate', () => {
    expect(reliableTotalCostRate({ nominalRate: 5, totalCostRate: 6.2 })).toBe(6.2);
    expect(reliableTotalCostRate({ nominalRate: 5, totalCostRate: 5 })).toBe(5);
  });

  it('gives null when the СВТ is lower than the nominal rate (impossible, so data error)', () => {
    expect(reliableTotalCostRate({ nominalRate: 4.5, totalCostRate: 0.28 })).toBeNull();
  });

  it('gives null when the СВТ is 0 (not given)', () => {
    expect(reliableTotalCostRate({ nominalRate: 0, totalCostRate: 0 })).toBeNull();
    expect(reliableTotalCostRate({ nominalRate: 4, totalCostRate: 0 })).toBeNull();
  });
});
