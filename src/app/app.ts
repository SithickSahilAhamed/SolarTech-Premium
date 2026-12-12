import { DOCUMENT, PLATFORM_ID, Component, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { SiteState } from './site-state';
import { l, listing, location } from './business';
import { canonicalOrigin } from './site-origin';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LucideAngularModule],
  templateUrl: './app.html',
  host: { '(window:scroll)': 'updateScroll()' },
})
export class App {
  readonly site = inject(SiteState);
  readonly menu = signal(false);
  readonly scrolled = signal(false);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly navigation = signal(0);
  readonly listing = listing;
  readonly isHome = computed(() => { this.navigation(); return this.router.url.split(/[?#]/, 1)[0] === '/'; });
  readonly links = [
    { path: '/', label: l('Home', 'முகப்பு') },
    { path: '/about', label: l('About', 'எங்களைப் பற்றி') },
    { path: '/services', label: l('Services', 'சேவைகள்') },
    { path: '/projects', label: l('Projects', 'எங்கள் பணிகள்') },
    { path: '/solar-calculator', label: l('Pricing', 'விலை மதிப்பீடு') },
    { path: '/blog', label: l('Blog', 'கட்டுரைகள்') },
    { path: '/contact', label: l('Contact', 'தொடர்பு') },
  ];

  constructor() {
    this.router.events.subscribe((event) => {
      if (!(event instanceof NavigationEnd)) return;
      this.menu.set(false);
      this.navigation.update((count) => count + 1);
      if (!this.browser) return;
      const path = event.urlAfterRedirects.split('?')[0];
      if (this.navigation() > 1 && !['/admin', '/privacy', '/terms'].includes(path)) {
        void fetch('/api/visit', { method: 'POST', keepalive: true }).catch(() => undefined);
      }
    });
    effect(() => this.updateMetadata());
  }

  updateScroll() {
    this.scrolled.set((this.document.defaultView?.scrollY ?? 0) > 25);
  }

  updateMetadata() {
    this.navigation();
    let current = this.route;
    while (current.firstChild) current = current.firstChild;
    const { title, description, index } = current.snapshot.data;
    const company = this.site.company();
    const titleText = title ? this.site.label(title) + ' | Hi Tech Solar' : 'Hi Tech Solar Energy Solution | Vaniyambadi';
    const summary = description ? this.site.label(description) : this.site.tr('Explore rooftop solar, backup power and water solutions in Vaniyambadi, Tamil Nadu.', 'வாணியம்பாடியில் சூரிய மின்சாரம், மின்காப்பு மற்றும் நீர் தீர்வுகளை அறியுங்கள்.');
    const path = this.router.url.split(/[?#]/)[0];
    const url = canonicalOrigin ? new URL(path, canonicalOrigin).href : path;
    this.title.setTitle(titleText);
    this.meta.updateTag({ name: 'description', content: summary });
    this.meta.updateTag({ name: 'robots', content: !canonicalOrigin || index === false ? 'noindex, nofollow' : 'index, follow' });
    this.meta.updateTag({ property: 'og:title', content: titleText });
    this.meta.updateTag({ property: 'og:description', content: summary });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: this.site.language() === 'ta' ? 'ta_IN' : 'en_IN' });
    this.meta.updateTag({ property: 'og:url', content: url });
    if (company.hero && canonicalOrigin) this.meta.updateTag({ property: 'og:image', content: new URL(company.hero, canonicalOrigin).href });
    let canonical = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
    let data = this.document.head.querySelector<HTMLScriptElement>('#local-business');
    if (!data) {
      data = this.document.createElement('script');
      data.id = 'local-business';
      data.type = 'application/ld+json';
      this.document.head.appendChild(data);
    }
    const address = { '@type': 'PostalAddress', streetAddress: company.address, addressLocality: 'Vaniyambadi', addressRegion: 'Tamil Nadu', postalCode: '635751', addressCountry: 'IN' };
    data.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: company.name,
      telephone: company.phone, address, geo: { '@type': 'GeoCoordinates', ...location }, hasMap: listing,
      ...(canonicalOrigin ? { url: canonicalOrigin } : {}),
      ...(company.hours === 'Monday – Saturday, 9 AM – 8 PM' ? { openingHours: 'Mo-Sa 09:00-20:00' } : {}),
    }).replace(/</g, '\\u003c');
  }
}
