import { DatePipe, NgTemplateOutlet } from '@angular/common';
import '@angular/common/locales/global/ta';
import { Component, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideAngularModule } from 'lucide-angular';
import { CalculatorComponent } from './calculator';
import { ContactSectionComponent } from './contact-section';
import { DepthMotionDirective } from './depth-motion';
import { FeaturedServicesComponent } from './featured-services';
import { GalleryComponent } from './gallery';
import { l, listing, products, projectCategories, services, subsidyGuide, subsidyPortal } from './business';
import { SiteState } from './site-state';

@Component({
  imports: [RouterLink, DatePipe, NgTemplateOutlet, CalculatorComponent, ContactSectionComponent, FeaturedServicesComponent, GalleryComponent, LucideAngularModule, DepthMotionDirective],
  templateUrl: './page.html',
})
export class PageComponent {
  readonly site = inject(SiteState);
  private readonly route = inject(ActivatedRoute);
  private readonly data = toSignal(this.route.data, { requireSync: true });
  private readonly params = toSignal(this.route.paramMap, { requireSync: true });
  readonly type = computed(() => this.data()['page'] as string);
  readonly filter = signal('all');
  readonly search = signal('');
  readonly started = signal(false);
  readonly mediaFilter = signal('all');
  readonly reviewIndex = signal(0);
  readonly reviewItems = computed(() => this.site.places()?.reviews || []);
  readonly currentReview = computed(() => this.reviewItems()[this.reviewIndex()] || this.reviewItems()[0]);
  readonly mediaPhotos = computed(() => this.site.assets.installationPhotos.filter((item) => this.mediaFilter() === 'all' || this.mediaFilter() === item.category));
  readonly listing = listing;
  readonly portal = subsidyPortal;
  readonly guide = subsidyGuide;
  readonly categories = {
    solar: l('Solar', 'சூரிய மின்'), heating: l('Water Heating', 'நீர் சூடாக்கம்'),
    power: l('Power Backup', 'மின்காப்பு'), water: l('Water & Electrical', 'நீர் மற்றும் மின்சாரம்'),
  };
  readonly projectCategories = projectCategories;
  readonly keys = Object.keys;
  readonly catalogue = computed(() => this.type() === 'products' ? this.site.catalog('product', products) : this.site.catalog('service', services));
  readonly filtered = computed(() => this.catalogue().filter((item) => {
    const needle = this.search().trim().toLowerCase();
    return (this.filter() === 'all' || item.category === this.filter()) &&
      (!needle || [item.title.en, item.title.ta, item.description.en, item.description.ta].some((value) => value.toLowerCase().includes(needle)));
  }));
  readonly selected = computed(() => this.site.catalog('service', services).find((item) => item.slug === (this.data()['slug'] || this.params().get('slug'))));
  readonly project = computed(() => this.site.projects().find((item) => item.slug === this.params().get('slug')));
  readonly projects = computed(() => this.site.projects().filter((item) => this.filter() === 'all' || item.category === this.filter()));
  readonly photos = computed(() => this.projects().flatMap((item) => item.photos));
  readonly title = computed(() => this.selected()?.title || this.project()?.title || this.data()['title'] || l('Page not found', 'பக்கம் கிடைக்கவில்லை'));
  readonly description = computed(() => this.selected()?.description || this.data()['description']);
  readonly kicker = computed(() => ({
    about: l('OUR BUSINESS','எங்கள் நிறுவனம்'), services: l('WHAT WE DO','எங்கள் பணி'), service: l('SOLAR & ELECTRICAL','சூரிய மின் மற்றும் மின்சாரம்'),
    products: l('EQUIPMENT CATALOGUE','சாதனப் பட்டியல்'), projects: l('INSTALLATION PORTFOLIO','நிறுவல் தொகுப்பு'), project: l('PROJECT DETAILS','திட்ட விவரங்கள்'),
    'solar-calculator': l('PLAN YOUR SYSTEM','உங்கள் அமைப்பைத் திட்டமிடுங்கள்'), reviews: l('CUSTOMER FEEDBACK','வாடிக்கையாளர் கருத்து'),
    contact: l('VANIYAMBADI, TAMIL NADU','வாணியம்பாடி, தமிழ்நாடு'), subsidy: l('PM SURYA GHAR','PM SURYA GHAR'),
  })[this.type()]);
  readonly genericFaq = [
    { question: l('What should I bring to a consultation?', 'ஆலோசனைக்கு என்ன கொண்டு வர வேண்டும்?'),
      answer: l('Share what you want to power, your available space and a recent electricity bill. Site details help narrow down the options.', 'மின்சாரம் தேவைப்படும் பயன்பாடு, உள்ள இடம், சமீபத்திய மின் கட்டணத்தைப் பகிருங்கள். தள விவரங்கள் பொருத்தமான தேர்வை அறிய உதவும்.') },
    { question: l('How can I check availability and get a price?', 'கிடைப்பையும் விலையையும் எப்படி அறியலாம்?'),
      answer: l('Contact the shop with your requirements. Equipment, site work and installation needs can affect the quotation.', 'தேவைகளுடன் கடையைத் தொடர்பு கொள்ளுங்கள். சாதனம், தளப் பணி, நிறுவல் தேவைகள் விலைப்புள்ளியை மாற்றலாம்.') },
  ];

  constructor() {
    afterNextRender(() => this.started.set(true));
    effect(() => {
      const type = this.type();
      this.filter.set('all');
      this.search.set('');
      this.mediaFilter.set('all');
      this.reviewIndex.set(0);
      if (this.started() && (type === 'reviews' || type === 'about')) void this.site.loadPlaces(this.site.language());
    });
  }
  linkFor(title: string) { return this.site.whatsapp(this.site.tr('Hello HI TECH SOLAR ENERGY SOLUTION, I would like to enquire about ', 'வணக்கம் HI TECH SOLAR ENERGY SOLUTION, இதைப் பற்றி விசாரிக்க விரும்புகிறேன் ') + title + '.'); }
}
