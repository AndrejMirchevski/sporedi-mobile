/** API settings. */

/** Base URL of the NBRM public API. Always ends with a slash. */
export const BASE_URL = 'https://sporedi.nbrm.mk/to/api/public/';

/**
 * NBRM's exchange-rate service (not part of the sporedi API). Called with `StartDate`, `EndDate`
 * (dd.MM.yyyy) and `format=json`; the response is a plain array without the `{ isSuccess, data }` envelope.
 */
export const EXCHANGE_RATES_URL = 'https://www.nbrm.mk/KLServiceNOV/GetExchangeRate';

/** When true, endpoints return the JSON samples from `src/api/mocks/` instead of calling the network. */
export const USE_MOCKS = false;

/** A request that takes longer than this is aborted. */
export const REQUEST_TIMEOUT_MS = 15000;
