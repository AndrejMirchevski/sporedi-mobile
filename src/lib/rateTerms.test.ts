import { parseRateTerms } from './rateTerms';

describe('parseRateTerms', () => {
  it('reads a follow-up rate that has no stated fixed period', () => {
    expect(parseRateTerms('Со животно осигурување. Потоа променлива стапка 6.25%')).toEqual({
      fixedMonths: null,
      followUpRate: 6.25,
      marginPoints: null,
      reference: null,
    });
  });

  it('reads a fixed period in years, the later rate and the EURIBOR margin', () => {
    const info =
      'СУПЕР СТАНБЕН со ризико животно осигурување; 2,90% фиксна во првите 5 години; 4,896% (6м ЕУРИБОР + 2,30 процентни поени, не пониска од 4,50%) годишна, променлива по истекот на првите 5 години.';
    expect(parseRateTerms(info)).toEqual({ fixedMonths: 60, followUpRate: 4.896, marginPoints: 2.3, reference: 'ЕУРИБОР' });
  });

  it('reads one fixed period named in months, and the НРКС margin written before it', () => {
    const info =
      'со осигурување незгода: 5,5% фиксна камата за првите 24 месеци со животно осигурување: 5,3% фиксна камата за првите 24 месеци За сите типови: После 24 месеци, варијабилна за остатокот од периодот: 5 п.п. + НРКС';
    expect(parseRateTerms(info)).toEqual({ fixedMonths: 24, followUpRate: null, marginPoints: 5, reference: 'НРКС' });
  });

  it('reads the margin written after the reference', () => {
    const terms = parseRateTerms('Променлива к.с. по завршување на периодот на фиксна камата: НРКС+ 6 п.п., но не пониска од 8%');
    expect(terms).toEqual({ fixedMonths: null, followUpRate: null, marginPoints: 6, reference: 'НРКС' });
  });

  it('does not guess when the text names several fixed periods', () => {
    const info = '3,7% фиксна камата за првите 120 м. 3,25% фиксна камата за првите 60 м. После 120 или 60 месеци, 3,6 п.п. + НРКС';
    expect(parseRateTerms(info)?.fixedMonths).toBeNull();
  });

  it('returns null when the text has no rate terms', () => {
    expect(parseRateTerms('Обезбедување-депозит мин. 103%')).toBeNull();
    expect(parseRateTerms('')).toBeNull();
    expect(parseRateTerms(undefined)).toBeNull();
  });
});
