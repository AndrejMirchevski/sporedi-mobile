/** Opening a bank's product page: when the page is gone, fall back to the bank's home page. */

export const LINK_CHECK_TIMEOUT_MS = 4000;

export type BankLinkTarget = {
  /** The address to open. */
  url: string;
  /** True when the product page is gone and `url` is the bank's home page. */
  isHomePage: boolean;
};

/** Only "not found" and "gone" mean the page is broken; 403, 5xx and the like may still open in a browser. */
export function isPageGone(status: number): boolean {
  return status === 404 || status === 410;
}

/** `https://moznosti.com.mk/a/b?x=1` → `https://moznosti.com.mk`. `undefined` if it is not an http(s) address. */
export function homePageOf(url: string): string | undefined {
  // Not `new URL(url).origin`: React Native's URL does not implement `origin`.
  return /^https?:\/\/[^/?#]+/i.exec(url)?.[0];
}

/** The decision: `status` is the HTTP status of the check, or `null` if the check failed or timed out. */
export function pickTarget(url: string, status: number | null): BankLinkTarget {
  const home = status !== null && isPageGone(status) ? homePageOf(url) : undefined;
  return home ? { url: home, isHomePage: true } : { url, isHomePage: false };
}

/** Checks the page with a GET (4 s timeout) and returns what to open. Never throws. */
export async function resolveBankLink(
  url: string,
  fetchFn: typeof fetch = fetch,
  timeoutMs: number = LINK_CHECK_TIMEOUT_MS,
): Promise<BankLinkTarget> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchFn(url, { signal: controller.signal });
    return pickTarget(url, response.status);
  } catch {
    return pickTarget(url, null);
  } finally {
    clearTimeout(timer);
  }
}
