import { Component, afterNextRender, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { l, phases, services } from './business';
import { SiteState } from './site-state';

@Component({
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './home.html',
})
export class HomeComponent {
  readonly site = inject(SiteState);
  readonly phases = phases;
  readonly highlights = computed(() => [0, 5, 8].map((i) => {
    const seed = services[i];
    return this.site.catalog('service', services).find((item) => item.slug === seed.slug) || seed;
  }));
  readonly benefits = [
    { icon: 'zap', title: l('Lower electricity bills', 'குறைந்த மின் கட்டணம்'), detail: l('Generate power where you use it.', 'மின்சாரத்தைப் பயன்படுத்தும் இடத்திலேயே உற்பத்தி செய்யுங்கள்.') },
    { icon: 'leaf', title: l('Clean, renewable energy', 'தூய புதுப்பிக்கத்தக்க ஆற்றல்'), detail: l('Make use of the sunlight you already receive.', 'இயற்கையாகக் கிடைக்கும் சூரிய ஒளியைப் பயன்படுத்துங்கள்.') },
    { icon: 'shield-check', title: l('More energy independence', 'அதிக ஆற்றல் தன்னிறைவு'), detail: l('Use less electricity from the grid.', 'மின் வாரியத்திலிருந்து பெறும் மின்சாரத்தைக் குறையுங்கள்.') },
  ];

  constructor() {
    afterNextRender(() => { void this.site.loadPlaces(); });
  }
}
