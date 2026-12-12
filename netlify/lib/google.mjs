export const googlePlaceId = 'ChIJF4NCkoiprTsRXKxux2Csuew';
export const configuredPlaceId = () => process.env.GOOGLE_PLACE_ID || googlePlaceId;
const googleRoot = 'https://places.googleapis.com/v1/';
export function fetchPlaces(path, headers = {}) {
  return fetch(googleRoot + path, {
    headers: { 'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY, ...headers },
    signal: AbortSignal.timeout(7000),
  });
}
export function googleUrl(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || !/(^|\.)(google\.com|googleapis\.com|googleusercontent\.com|gstatic\.com|goo\.gl)$/.test(parsed.hostname)) return undefined;
    return parsed.href;
  } catch { return undefined; }
}
export function author(attribution) {
  return { name: attribution.displayName, profile: googleUrl(attribution.uri), avatar: googleUrl(attribution.photoUri) };
}
