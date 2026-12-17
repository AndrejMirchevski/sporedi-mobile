import type { Deposit, Loan } from '@/domain/types';
import { setCurrentLanguage } from '@/i18n';

import { CSV_BOM, csvNumber, toCsv } from './csv';
import { exportFileName, isoDay } from './fileName';
import { filterSummary } from './filterSummary';
import { escapeHtml, toHtml, type ExportDocument } from './html';
import { depositTable, latestUpdatedAt, loanTable } from './offerTables';
import type { ExportTable } from './types';

const deposit: Deposit = {
  id: 'd1',
  bankId: 1,
  bankName: 'Стопанска банка',
  currency: 'MKD',
  termMonths: 12,
  isSight: false,
  minAmount: 60000,
  rateType: 'Фиксна',
  nominalRate: 3.1,
  info: '',
  updatedAt: '2026-12-16T10:00:00',
};

const loan: Loan = {
  id: 'l1',
  bankId: 2,
  bankName: 'Банка "Х"; АД',
  loanType: 'Станбен',
  incomeType: 'Плата',
  rateType: 'Променлива',
  currency: 'EUR',
  fxClause: false,
  secured: true,
  maxAmount: null,
  termMonths: null,
  nominalRate: 4.5,
  totalCostRate: 0,
  info: '',
  updatedAt: '2026-12-17T08:00:00',
};

beforeEach(() => setCurrentLanguage('mk'));

describe('toCsv', () => {
  const table: ExportTable = {
    columns: [{ header: 'Банка' }, { header: 'Камата (%)', csvHeader: 'Камата' }],
    rows: [[{ text: 'Банка А' }, { text: '3,10%', number: 3.1, decimals: 2 }]],
  };

  it('starts with a UTF-8 BOM, separates with commas and ends each line with CRLF', () => {
    const csv = toCsv(table);
    expect(csv.startsWith(CSV_BOM)).toBe(true);
    expect(csv).toBe(`${CSV_BOM}Банка,Камата\r\nБанка А,3.10\r\n`);
  });

  it('writes plain numbers with a decimal point: fixed decimals for rates, none for whole amounts', () => {
    expect(csvNumber(3.1, 2)).toBe('3.10');
    expect(csvNumber(50000000)).toBe('50000000');
    expect(csvNumber(60000.5)).toBe('60000.5');
    expect(csvNumber(12)).toBe('12');
  });

  it('leaves unknown numbers empty', () => {
    const csv = toCsv({ columns: [{ header: 'a' }], rows: [[{ text: '—', number: null }]] });
    expect(csv).toBe(`${CSV_BOM}a\r\n\r\n`);
  });

  it('quotes fields with , " or line breaks, but not ;', () => {
    const csv = toCsv({
      columns: [{ header: 'a' }],
      rows: [[{ text: 'Банка "Х", АД' }], [{ text: 'два\nреда' }], [{ text: 'а; б' }]],
    });
    expect(csv).toContain('"Банка ""Х"", АД"');
    expect(csv).toContain('"два\nреда"');
    expect(csv).toContain('\r\nа; б\r\n');
  });

  it('defuses text that Excel would run as a formula', () => {
    const csv = toCsv({ columns: [{ header: 'a' }], rows: [[{ text: '=1+1' }]] });
    expect(csv).toContain("'=1+1");
  });
});

describe('toHtml', () => {
  const doc: ExportDocument = {
    lang: 'mk',
    title: 'Камати на депозити',
    meta: 'Ажурирано на 16.12.2026 · Понуди: 1',
    filterLine: 'Филтри: Валута: MKD',
    disclaimer: 'Важно <текст>',
    columns: [{ header: 'Банка' }, { header: 'Камата (%)' }, { header: 'Само за CSV', csvOnly: true }],
    rows: [[{ text: 'Банка <А>' }, { text: '3,10%', number: 3.1 }, { text: 'Не' }]],
  };

  it('contains the title, the date line, the filters, the table and the disclaimer', () => {
    const html = toHtml(doc);
    expect(html).toContain('<html lang="mk">');
    expect(html).toContain('Камати на депозити');
    expect(html).toContain('Ажурирано на 16.12.2026');
    expect(html).toContain('Филтри: Валута: MKD');
    expect(html).toContain('<th>Банка</th>');
    expect(html).toContain('<td class="num">3,10%</td>');
    expect(html).toContain('Важно &lt;текст&gt;');
  });

  it('leaves out the CSV-only columns', () => {
    const html = toHtml(doc);
    expect(html).not.toContain('Само за CSV');
    expect(html).not.toContain('<td>Не</td>');
  });

  it('escapes the data and leaves out an empty filter line', () => {
    const html = toHtml({ ...doc, filterLine: '' });
    expect(html).toContain('Банка &lt;А&gt;');
    expect(html).not.toContain('class="filters"');
    expect(escapeHtml(`<a href="x">&'`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  });
});

describe('exportFileName', () => {
  it('uses the local date and a Latin name per kind', () => {
    const date = new Date(2026, 11, 7);
    expect(isoDay(date)).toBe('2026-12-07');
    expect(exportFileName('deposits', 'csv', date)).toBe('sporedi-depoziti-2026-12-07.csv');
    expect(exportFileName('loans', 'pdf', date)).toBe('sporedi-krediti-2026-12-07.pdf');
    expect(exportFileName('compare', 'pdf', date)).toBe('sporedi-sporedba-2026-12-07.pdf');
  });
});

describe('filterSummary', () => {
  it('joins the entries and is empty without any', () => {
    expect(filterSummary([{ label: 'Валута', value: 'MKD' }, { label: 'Рок', value: '12 месеци' }])).toBe(
      'Валута: MKD · Рок: 12 месеци',
    );
    expect(filterSummary([])).toBe('');
  });
});

describe('offer tables', () => {
  const sight: Deposit = { ...deposit, id: 'd2', termMonths: null, isSight: true };

  it('builds one deposit row; the CSV gets plain numbers and the PDF the card texts', () => {
    const { columns, rows } = depositTable([deposit]);
    expect(columns.map((c) => c.header)).toEqual([
      'Банка', 'Камата (%)', 'Рок', 'По видување', 'Валута', 'Мин. износ', 'Тип на стапка',
    ]);
    expect(rows[0]).toHaveLength(columns.length);
    expect(rows[0].map((cell) => cell.text)).toEqual([
      'Стопанска банка', '3,10%', '12 месеци', 'Не', 'MKD', '60.000,00 ден.', 'Фиксна',
    ]);
    expect(toCsv({ columns, rows })).toBe(
      `${CSV_BOM}Банка,Камата (%),Рок (месеци),По видување,Валута,Мин. износ,Тип на стапка\r\n` +
        'Стопанска банка,3.10,12,Не,MKD,60000,Фиксна\r\n',
    );
  });

  it('writes a sight deposit with an empty term and "Да" in the sight column', () => {
    const { columns, rows } = depositTable([sight]);
    expect(rows[0][2]).toEqual({ text: 'По видување', number: null });
    expect(toCsv({ columns, rows })).toContain('Стопанска банка,3.10,,Да,MKD,60000,Фиксна');
  });

  it('shows the sight column in the CSV only', () => {
    const { columns, rows } = depositTable([deposit]);
    const html = toHtml({ columns, rows, lang: 'mk', title: 't', meta: 'm', filterLine: '', disclaimer: 'd' });
    expect(html).not.toContain('<th>По видување</th>');
    expect(html).toContain('12 месеци');
  });

  it('shows an unknown СВТ, amount and term as a dash in the PDF and as empty cells in the CSV', () => {
    const { columns, rows } = loanTable([loan]);
    expect(rows[0]).toHaveLength(columns.length);
    expect(rows[0][3]).toEqual({ text: '—', number: null });
    expect(rows[0][4]).toEqual({ text: '—', number: null });
    expect(rows[0][5]).toEqual({ text: '—', number: null });
    expect(rows[0][8].text).toBe('Не');
    expect(rows[0][9].text).toBe('Да');
    expect(toCsv({ columns, rows })).toContain('"Банка ""Х""; АД",Станбен,4.50,,,,EUR,Променлива,Не,Да');
  });

  it('follows the current language', () => {
    setCurrentLanguage('en');
    expect(depositTable([deposit]).columns[0].header).toBe('Bank');
    expect(depositTable([deposit]).columns[2].csvHeader).toBe('Term (months)');
    expect(loanTable([loan]).rows[0][9].text).toBe('Yes');
  });

  it('finds the newest update date', () => {
    expect(latestUpdatedAt([deposit, loan])).toBe('2026-12-17T08:00:00');
    expect(latestUpdatedAt([])).toBeNull();
  });

  it('adds a denar column for foreign amounts only when rates are given', () => {
    const name = { mk: '', en: '', sq: '' };
    const rates = { date: '2026-12-17', rates: [{ code: 'EUR', name, rate: 60, change: null }] };
    const eur: Deposit = { ...deposit, currency: 'EUR', minAmount: 100 };
    const without = depositTable([deposit, eur]);
    const withRates = depositTable([deposit, eur], rates);
    expect(withRates.columns).toHaveLength(without.columns.length + 1);
    expect(withRates.rows.every((row) => row.length === withRates.columns.length)).toBe(true);
    expect(withRates.rows[1][6]).toEqual({ text: '6.000,00 ден.', number: 6000, decimals: undefined });
    expect(depositTable([deposit], rates).columns).toHaveLength(without.columns.length);
  });
});
