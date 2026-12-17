/** Opening Google Maps with a search: the phone's Maps app or the browser handles it, so no GPS code or permission is needed. */

const MAPS_SEARCH_URL = 'https://www.google.com/maps/search/?api=1&query=';

/** The address of a Maps search for `query`, e.g. a bank's name or "банка". */
export function mapsSearchUrl(query: string): string {
  return `${MAPS_SEARCH_URL}${encodeURIComponent(query.trim())}`;
}
