/** API settings. */

/** Base URL of the NBRM public API. Always ends with a slash. */
export const BASE_URL = 'https://sporedi.nbrm.mk/to/api/public/';

/** When true, endpoints return the JSON samples from `src/api/mocks/` instead of calling the network. */
export const USE_MOCKS = false;

/** A request that takes longer than this is aborted. */
export const REQUEST_TIMEOUT_MS = 15000;
