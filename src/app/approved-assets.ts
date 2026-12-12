import type { Photo, Project } from './business';

// Only add originals that the rights holder has approved for this website.
// Keep Google Maps Platform photos in the attributed live integration.
export const approvedAssets: {
  business: { hero?: string; storefront?: string; logo?: string };
  projects: Project[];
  reviewPhotos: Photo[];
} = { business: {}, projects: [], reviewPhotos: [] };
