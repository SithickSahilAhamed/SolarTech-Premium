import { json, rate } from '../lib/http.mjs';
import { author, configuredPlaceId, fetchPlaces, googleUrl } from '../lib/google.mjs';

export default async function handler(request) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
  if (!process.env.GOOGLE_PLACES_API_KEY) return json({ error: 'Google Places is not configured' }, 503);
  const lang = new URL(request.url).searchParams.get('lang') === 'ta' ? 'ta' : 'en';
  try {
    const placeId = configuredPlaceId();
    const response = await fetchPlaces('places/' + encodeURIComponent(placeId) + '?languageCode=' + lang, {
      'X-Goog-FieldMask': 'rating,userRatingCount,reviews,photos,googleMapsLinks,attributions',
    });
    if (!response.ok) throw new Error('Google Places unavailable');
    const place = await response.json();
    const links = place.googleMapsLinks || {};
    const photoDescription = { en: 'Photo shared on the business’s Google Maps listing', ta: 'நிறுவனத்தின் Google Maps பட்டியலில் பகிரப்பட்ட படம்' };
    const reviews = (place.reviews || []).filter((review) => review.authorAttribution?.displayName && googleUrl(review.googleMapsUri)).map((review) => ({
      author: author(review.authorAttribution), rating: review.rating, date: review.publishTime,
      text: review.text?.text || review.originalText?.text || '', original: googleUrl(review.googleMapsUri),
      flag: googleUrl(review.flagContentUri),
    }));
    const photos = (place.photos || []).filter((photo) => photo.name.startsWith('places/' + placeId + '/photos/') && googleUrl(photo.googleMapsUri)).map((photo) => ({
      src: '/api/place-photo?id=' + encodeURIComponent(photo.name), preview: '/api/place-photo?preview=1&id=' + encodeURIComponent(photo.name),
      alt: photoDescription, category: 'google', original: googleUrl(photo.googleMapsUri), flag: googleUrl(photo.flagContentUri),
      author: (photo.authorAttributions || []).map(author),
    }));
    const attribution = (place.attributions || []).map(({ provider, providerUri }) => ({ provider, providerUri: googleUrl(providerUri) }));
    return json({ rating: place.rating, count: place.userRatingCount, read: googleUrl(links.reviewsUri), write: googleUrl(links.writeAReviewUri),
      reviews, photos, attribution });
  } catch {
    return json({ error: 'Google Places is temporarily unavailable' }, 503);
  }
}
export const config = { path: '/api/places', rateLimit: rate(25) };
