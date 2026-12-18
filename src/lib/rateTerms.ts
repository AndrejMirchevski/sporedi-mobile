/**
 * Reads the rate terms banks write in a loan's free text (`Loan.info`), which is always Macedonian.
 * Conservative: a value is returned only when the text names it once, unambiguously. When the text gives
 * several different values (one per product), or none, that value is `null`, never a guess.
 */

export type RateTerms = {
  /** Months the first rate is fixed for ("фиксна камата за првите 24 месеци", "2,90% фиксна во првите 5 години"). */
  fixedMonths: number | null;
  /** The explicit rate (%) that replaces the first one ("Потоа променлива стапка 6.25%"). */
  followUpRate: number | null;
  /** Percentage points added to a reference rate ("НРКС + 5 п.п."). */
  marginPoints: number | null;
  /** The reference rate named next to the margin: НРКС or ЕУРИБОР. */
  reference: string | null;
};

const NUMBER = String.raw`(\d+(?:[.,]\d+)?)`;
const POINTS = String.raw`(?:п\.\s?п\.|процентни\s+поени)`;
const REFERENCE = String.raw`(НРКС|ЕУРИБОР)`;

const FIXED_MONTHS = new RegExp(String.raw`првите\s+(\d+)\s*(?:м\.|мес)`, 'gi');
const FIXED_YEARS = new RegExp(String.raw`првите\s+(\d+)\s*(?:год)`, 'gi');
const FOLLOW_UP_THEN = new RegExp(String.raw`Потоа\s+променлива\s+стапка\s*${NUMBER}\s*%`, 'gi');
const FOLLOW_UP_AFTER = new RegExp(String.raw`${NUMBER}\s*%\s*\([^)]*\)\s*годишна,?\s*променлива\s+по\s+истекот`, 'gi');
const MARGIN_BEFORE = new RegExp(String.raw`${NUMBER}\s*${POINTS}\s*\+\s*${REFERENCE}`, 'gi');
const MARGIN_AFTER = new RegExp(String.raw`${REFERENCE}\s*\+\s*${NUMBER}\s*${POINTS}`, 'gi');

const toNumber = (text: string): number => Number(text.replace(',', '.'));

/** Every capture of `group` in `text`, as numbers, without repeats. */
function distinct(pattern: RegExp, text: string, group: number, scale = 1): number[] {
  const found = Array.from(text.matchAll(pattern), (match) => toNumber(match[group]) * scale);
  return found.filter((value, index) => Number.isFinite(value) && found.indexOf(value) === index);
}

/** The only value in the list, or `null` when there are none or several. */
const single = (values: number[]): number | null => (values.length === 1 ? values[0] : null);

/** Reads the fixed period, follow-up rate and reference margin from a loan's `info`; `null` when it names none. */
export function parseRateTerms(info: string | undefined): RateTerms | null {
  if (!info) return null;

  const fixedMonths = single([...distinct(FIXED_MONTHS, info, 1), ...distinct(FIXED_YEARS, info, 1, 12)]);
  const followUpRate = single([...distinct(FOLLOW_UP_THEN, info, 1), ...distinct(FOLLOW_UP_AFTER, info, 1)]);

  const margins = [
    ...Array.from(info.matchAll(MARGIN_BEFORE), (m) => ({ points: toNumber(m[1]), reference: m[2].toUpperCase() })),
    ...Array.from(info.matchAll(MARGIN_AFTER), (m) => ({ points: toNumber(m[2]), reference: m[1].toUpperCase() })),
  ];
  const sameAsFirst = margins.every((m) => m.points === margins[0].points && m.reference === margins[0].reference);
  const margin = margins.length > 0 && sameAsFirst ? margins[0] : null;

  if (fixedMonths === null && followUpRate === null && margin === null) return null;
  return { fixedMonths, followUpRate, marginPoints: margin?.points ?? null, reference: margin?.reference ?? null };
}
