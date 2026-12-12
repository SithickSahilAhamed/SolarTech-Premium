import { DOCUMENT, Injectable, afterNextRender, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { business, defaultMessage, type Localized, type Photo, type Places, type Project, type Topic } from './business';
import { googleSnapshot, officialMapEmbed, readReviewsOnGoogle, storefrontOnMaps, suppliedPhotos, writeReviewOnGoogle } from './map-sources';
import { approvedAssets, suppliedMedia } from './approved-assets';
import { defaultAssumptions, type Assumptions } from './solar';

export interface ContentRow {
  kind: 'service' | 'product' | 'project' | 'settings';
  slug: string;
  data: unknown;
}

@Injectable({ providedIn: 'root' })
export class SiteState {
  private readonly document = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  readonly language = signal<'en' | 'ta'>('en');
  readonly rows = signal<ContentRow[]>([]);
  readonly assets = approvedAssets;
  readonly places = signal<Places | null>(null);
  readonly map = this.sanitizer.bypassSecurityTrustResourceUrl(officialMapEmbed);
  readonly company = computed(() => ({
    ...business, ...this.assets.business,
    ...this.setting<Partial<typeof business>>('business'),
    name: business.name,
  }));
  readonly assumptions = computed(() => ({ ...defaultAssumptions, costPerKw: 0, ...this.setting<Partial<Assumptions>>('calculator') }));
  readonly projects = computed(() => {
    const projects = new Map(this.assets.projects.map((project) => [project.slug, project]));
    for (const row of this.rows().filter((item) => item.kind === 'project')) {
      projects.set(row.slug, { ...(row.data as Project), slug: row.slug });
    }
    return Array.from(projects.values());
  });
  readonly reviewPhotos: Photo[] = this.assets.reviewPhotos;
  readonly tel = computed(() => 'tel:' + this.company().phone.replace(/[^+\d]/g, ''));
  readonly snapshot = googleSnapshot;
  readonly storefrontOnMaps = storefrontOnMaps;
  readonly suppliedPhotos = suppliedPhotos;
  readonly writeReviews = computed(() => this.places()?.write || writeReviewOnGoogle);
  readonly readReviews = computed(() => this.places()?.read || readReviewsOnGoogle);

  constructor() {
    afterNextRender(() => {
      try {
        const preferred = localStorage.getItem('solar_language');
        if (preferred === 'ta') this.setLanguage('ta');
      } catch { /* The app still works with browser storage disabled. */ }
      void this.loadContent();
      if (!['/admin', '/privacy', '/terms'].includes(this.document.location.pathname)) {
        void fetch('/api/visit', { method: 'POST', keepalive: true }).catch(() => undefined);
      }
    });
  }

  tr(en: string, ta: string) { return this.language() === 'en' ? en : ta; }
  label(value: Localized) { return value[this.language()]; }

  setLanguage(language: 'en' | 'ta') {
    this.language.set(language);
    this.document.documentElement.lang = language;
    try { localStorage.setItem('solar_language', language); } catch { /* Optional preference. */ }
  }

  whatsapp(message = defaultMessage) {
    const number = this.company().whatsapp.replace(/\D/g, '');
    return /^[1-9]\d{9,14}$/.test(number) ? 'https://wa.me/' + number + '?text=' + encodeURIComponent(message) : '';
  }

  catalog(kind: 'service' | 'product', fallback: Topic[]) {
    const photos = kind === 'service' ? suppliedMedia.services : suppliedMedia.products;
    const items = new Map<string, Topic>(fallback.map((item) => [item.slug, { ...item, image: item.image || photos[item.slug] }]));
    for (const row of this.rows().filter((item) => item.kind === kind)) {
      const original = items.get(row.slug);
      items.set(row.slug, { ...original, ...(row.data as Topic), slug: row.slug });
    }
    return Array.from(items.values()).filter((item) => item.title && item.description && item.benefit);
  }

  async loadPlaces(language = this.language()) {
    if (this.loadedLanguage === language || this.loadingLanguage === language) return;
    this.loadingLanguage = language;
    try {
      const response = await fetch('/api/places?lang=' + language);
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Places unavailable');
      const data = await response.json() as Places;
      if (this.loadingLanguage !== language) return;
      this.places.set(data);
      this.loadedLanguage = language;
    } catch {
      // The dated rating and source links remain available.
    } finally {
      if (this.loadingLanguage === language) this.loadingLanguage = undefined;
    }
  }

  private loadedLanguage?: string;
  private loadingLanguage?: string;

  private setting<T>(slug: string) {
    return this.rows().find((row) => row.kind === 'settings' && row.slug === slug)?.data as T | undefined;
  }

  private async loadContent() {
    try {
      const response = await fetch('/api/content');
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        this.rows.set(await response.json());
      }
    } catch { /* The website can render the owner-review preview offline. */ }
  }
}
