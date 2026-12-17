/** The newest `updatedAt` of the offers (ISO strings compare correctly as text); undefined for no offers. */
export function latestUpdate(offers: readonly { updatedAt: string }[]): string | undefined {
  let latest: string | undefined;
  for (const { updatedAt } of offers) {
    if (updatedAt && (latest === undefined || updatedAt > latest)) latest = updatedAt;
  }
  return latest;
}
