import { defaultSort, sortOrder, splitRows } from './byBank';
import type { CompareRow } from './compareRows';

function row(label: string, texts: string[], extra: Partial<CompareRow> = {}): CompareRow {
  return { label, cells: texts.map((text) => ({ text, best: false })), ...extra };
}

function valued(values: (number | null)[]): CompareRow {
  return { label: 'v', cells: values.map((value) => ({ text: String(value), best: false, value })), main: true };
}

describe('splitRows', () => {
  it('puts main rows first, same-for-all rows as text and the rest in conditions', () => {
    const result = splitRows([
      row('Rate', ['1', '2'], { main: true }),
      row('Currency', ['MKD', 'MKD']),
      row('Type', ['A', 'B']),
    ]);
    expect(result.main.map((r) => r.label)).toEqual(['Rate']);
    expect(result.same).toEqual([{ label: 'Currency', text: 'MKD' }]);
    expect(result.conditions.map((group) => group.map((r) => r.label))).toEqual([['Type']]);
  });

  it('never treats a single offer as the same for all', () => {
    expect(splitRows([row('Currency', ['MKD'])]).conditions).toHaveLength(1);
  });

  it('chunks 5 condition rows into 3 + 2', () => {
    const rows = ['a', 'b', 'c', 'd', 'e'].map((label) => row(label, ['x', 'y']));
    expect(splitRows(rows).conditions.map((group) => group.length)).toEqual([3, 2]);
  });

  it('fills the condition tables evenly', () => {
    const sizes = (count: number) =>
      splitRows(Array.from({ length: count }, (_, i) => row(`r${i}`, ['x', 'y']))).conditions.map((g) => g.length);
    expect(sizes(3)).toEqual([3]);
    expect(sizes(4)).toEqual([2, 2]);
    expect(sizes(7)).toEqual([3, 2, 2]);
  });
});

describe('sortOrder', () => {
  it('sorts ascending and descending', () => {
    expect(sortOrder(valued([3, 1, 2]), 'asc', 3)).toEqual([1, 2, 0]);
    expect(sortOrder(valued([3, 1, 2]), 'desc', 3)).toEqual([0, 2, 1]);
  });

  it('puts unknown values last in both directions', () => {
    const r = valued([null, 2, 1]);
    expect(sortOrder(r, 'asc', 3)).toEqual([2, 1, 0]);
    expect(sortOrder(r, 'desc', 3)).toEqual([1, 2, 0]);
  });

  it('keeps the original order for ties', () => {
    expect(sortOrder(valued([2, 1, 2, 1]), 'asc', 4)).toEqual([1, 3, 0, 2]);
    expect(sortOrder(valued([2, 1, 2, 1]), 'desc', 4)).toEqual([0, 2, 1, 3]);
  });

  it('keeps the original order without a row', () => {
    expect(sortOrder(undefined, 'asc', 3)).toEqual([0, 1, 2]);
  });
});

describe('defaultSort', () => {
  it('is null without main rows', () => {
    expect(defaultSort([])).toBeNull();
  });

  it('uses the marked row, else the first, with its first direction', () => {
    const first = row('a', ['1'], { sortFirst: 'desc' });
    const marked = row('b', ['1'], { defaultSort: true });
    expect(defaultSort([first, marked])).toEqual({ index: 1, dir: 'asc' });
    expect(defaultSort([first, row('c', ['1'])])).toEqual({ index: 0, dir: 'desc' });
  });
});
