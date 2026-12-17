/** One active filter: its label and the value shown to the user. */
export type FilterEntry = { label: string; value: string };

/** "Валута: MKD · Рок: 12 месеци". Empty when there are no entries. */
export function filterSummary(entries: readonly FilterEntry[]): string {
  return entries.map(({ label, value }) => `${label}: ${value}`).join(' · ');
}
