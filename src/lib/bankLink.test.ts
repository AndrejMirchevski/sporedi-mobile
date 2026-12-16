import { homePageOf, isPageGone, pickTarget, resolveBankLink } from './bankLink';

const PAGE = 'https://moznosti.com.mk/depoziti/fizicki-lica?x=1';
const HOME = 'https://moznosti.com.mk';

function fakeFetch(status: number): typeof fetch {
  return (async () => ({ status }) as Response) as typeof fetch;
}

describe('isPageGone', () => {
  it('is true only for 404 and 410', () => {
    expect([404, 410].every(isPageGone)).toBe(true);
    expect([200, 301, 403, 500, 503].some(isPageGone)).toBe(false);
  });
});

describe('homePageOf', () => {
  it('returns scheme and host', () => {
    expect(homePageOf(PAGE)).toBe(HOME);
    expect(homePageOf('http://bank.mk:8080/a#b')).toBe('http://bank.mk:8080');
  });

  it('returns undefined for other addresses', () => {
    expect(homePageOf('mailto:info@bank.mk')).toBeUndefined();
    expect(homePageOf('not a url')).toBeUndefined();
  });
});

describe('pickTarget', () => {
  it('falls back to the home page on 404 and 410', () => {
    expect(pickTarget(PAGE, 404)).toEqual({ url: HOME, isHomePage: true });
    expect(pickTarget(PAGE, 410)).toEqual({ url: HOME, isHomePage: true });
  });

  it('keeps the original link for every other result', () => {
    for (const status of [200, 302, 403, 500, null]) {
      expect(pickTarget(PAGE, status)).toEqual({ url: PAGE, isHomePage: false });
    }
  });

  it('keeps the original link when no home page can be derived', () => {
    expect(pickTarget('mailto:a@b.mk', 404)).toEqual({ url: 'mailto:a@b.mk', isHomePage: false });
  });
});

describe('resolveBankLink', () => {
  it('uses the home page on 404', async () => {
    expect(await resolveBankLink(PAGE, fakeFetch(404))).toEqual({ url: HOME, isHomePage: true });
  });

  it('keeps the link on 200', async () => {
    expect(await resolveBankLink(PAGE, fakeFetch(200))).toEqual({ url: PAGE, isHomePage: false });
  });

  it('keeps the link on a network error', async () => {
    const failing = (async () => {
      throw new TypeError('Network request failed');
    }) as typeof fetch;
    expect(await resolveBankLink(PAGE, failing)).toEqual({ url: PAGE, isHomePage: false });
  });

  it('keeps the link on timeout', async () => {
    const hanging = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      })) as unknown as typeof fetch;
    expect(await resolveBankLink(PAGE, hanging, 10)).toEqual({ url: PAGE, isHomePage: false });
  });
});
