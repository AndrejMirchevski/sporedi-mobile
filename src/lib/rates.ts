/** Currencies shown first on the exchange-rate list, in this order. */
const PRIORITY_CODES: readonly string[] = ['EUR', 'USD', 'CHF', 'GBP'];

/** Position of a code among the priority currencies; every other code comes after them. */
function priority(code: string): number {
  const index = PRIORITY_CODES.indexOf(code);
  return index === -1 ? PRIORITY_CODES.length : index;
}

/** EUR, USD, CHF, GBP first, then the rest alphabetically by code. Returns a new array. */
export function sortRates<T extends { code: string }>(rates: readonly T[]): T[] {
  return [...rates].sort((a, b) => priority(a.code) - priority(b.code) || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
}

const LATIN_FOR_CYRILLIC: Readonly<Record<string, string>> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ѓ: 'gj', е: 'e', ж: 'z', з: 'z', ѕ: 'dz', и: 'i', ј: 'j', к: 'k',
  л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ќ: 'k', у: 'u', ф: 'f',
  х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's',
};

/** Lower case, accents dropped, Cyrillic as plain Latin letters: "Евро" → "evro", "Franga" → "franga". */
function searchKey(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[а-шѓѕјљњќџ]/g, (letter) => LATIN_FOR_CYRILLIC[letter] ?? letter);
}

/**
 * The rates whose code or name (in the given language) contains the typed text, in the same order.
 * Ignores case, and Macedonian typed in Latin letters finds the Cyrillic name. Blank text keeps everything.
 */
export function filterRates<T extends { code: string; name: { mk: string; en: string; sq: string } }>(
  rates: readonly T[],
  query: string,
  language: 'mk' | 'en' | 'sq',
): T[] {
  const wanted = searchKey(query.trim());
  if (wanted === '') return [...rates];
  return rates.filter((rate) => searchKey(`${rate.code} ${rate.name[language]}`).includes(wanted));
}
