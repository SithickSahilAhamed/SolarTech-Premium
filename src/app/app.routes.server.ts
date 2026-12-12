import { RenderMode, ServerRoute } from '@angular/ssr';
import { services } from './business';

export const serverRoutes: ServerRoute[] = [
  ...services.map((item): ServerRoute => ({ path: 'services/' + item.slug, renderMode: RenderMode.Prerender })),
  { path: 'services/:slug', renderMode: RenderMode.Client },
  { path: 'projects/:slug', renderMode: RenderMode.Client },
  { path: 'admin', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
