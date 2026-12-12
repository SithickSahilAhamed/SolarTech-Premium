import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { DepthMotionDirective } from './depth-motion';
import { services, type Topic } from './business';
import { SiteState } from './site-state';

@Component({
  selector: 'solar-featured-services',
  imports: [RouterLink, LucideAngularModule, DepthMotionDirective],
  templateUrl: './featured-services.html',
})
export class FeaturedServicesComponent {
  readonly site = inject(SiteState);
  readonly active = signal('residential-rooftop-solar');
  private readonly slugs = ['residential-rooftop-solar', 'commercial-solar', 'solar-water-heaters',
    'inverters-batteries', 'hybrid-solar', 'solar-panel-maintenance'];
  readonly featured = computed(() => {
    const catalogue = this.site.catalog('service', services);
    return this.slugs.flatMap((slug) => catalogue.filter((item) => item.slug === slug));
  });
  readonly selected = computed<Topic | undefined>(() => this.featured().find((item) => item.slug === this.active()) || this.featured()[0]);
}
