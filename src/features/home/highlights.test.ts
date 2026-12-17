import { latestUpdate } from './highlights';

describe('latestUpdate', () => {
  it('returns the newest date, or undefined for no offers', () => {
    expect(latestUpdate([{ updatedAt: '2026-12-01T10:00:00' }, { updatedAt: '2026-12-16T08:00:00' }])).toBe(
      '2026-12-16T08:00:00',
    );
    expect(latestUpdate([])).toBeUndefined();
  });
});
