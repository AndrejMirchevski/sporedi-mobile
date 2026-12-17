import { formatDate, formatMoney, formatMultiple, formatPercent, formatRate, formatTerm } from './format';

describe('formatMoney', () => {
  it('formats denars, euros and other currencies', () => {
    expect(formatMoney(60000, 'MKD')).toBe('60.000,00 ден.');
    expect(formatMoney(60000, 'EUR')).toBe('60.000,00 €');
    expect(formatMoney(60000, 'USD')).toBe('60.000,00 USD');
  });

  it('groups large numbers and keeps cents', () => {
    expect(formatMoney(1234567.5, 'MKD')).toBe('1.234.567,50 ден.');
    expect(formatMoney(0, 'MKD')).toBe('0,00 ден.');
    expect(formatMoney(999, 'EUR')).toBe('999,00 €');
  });

  it('handles negatives and missing values', () => {
    expect(formatMoney(-1500, 'MKD')).toBe('-1.500,00 ден.');
    expect(formatMoney(null, 'MKD')).toBe('—');
  });
});

describe('formatPercent', () => {
  it('uses a decimal comma and two decimals', () => {
    expect(formatPercent(3.1)).toBe('3,10%');
    expect(formatPercent(12)).toBe('12,00%');
    expect(formatPercent(0.255)).toBe('0,26%');
  });
});

describe('formatRate', () => {
  it('uses a decimal comma and four decimals', () => {
    expect(formatRate(61.6366)).toBe('61,6366');
    expect(formatRate(0.0031)).toBe('0,0031');
    expect(formatRate(5)).toBe('5,0000');
    expect(formatRate(1234.5)).toBe('1.234,5000');
  });

  it('shows a dash for a value that is not a number', () => {
    expect(formatRate(Number.NaN)).toBe('—');
  });
});

describe('formatTerm', () => {
  it('handles singular, plural and sight', () => {
    expect(formatTerm(12)).toBe('12 месеци');
    expect(formatTerm(1)).toBe('1 месец');
    expect(formatTerm(0)).toBe('По видување');
    expect(formatTerm(null)).toBe('По видување');
  });
});

describe('formatDate', () => {
  it('formats the date part of an ISO timestamp', () => {
    expect(formatDate('2026-12-14T10:00:39')).toBe('14.12.2026');
    expect(formatDate('2026-12-16T10:00:25.27')).toBe('16.12.2026');
  });

  it('returns a dash for bad input', () => {
    expect(formatDate('')).toBe('—');
    expect(formatDate('not a date')).toBe('—');
  });
});

describe('formatMoney with whole amounts', () => {
  it('drops the decimals when asked', () => {
    expect(formatMoney(300000, 'MKD', 0)).toBe('300.000 ден.');
    expect(formatMoney(411999.6, 'MKD', 0)).toBe('412.000 ден.');
  });
});

describe('formatMultiple', () => {
  it('writes the multiple with a decimal comma and an x', () => {
    expect(formatMultiple(1.37333)).toBe('1,37x');
    expect(formatMultiple(null)).toBe('—');
  });
});
