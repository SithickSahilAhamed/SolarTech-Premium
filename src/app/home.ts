import { Component, computed, effect, inject, signal, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { CalculatorComponent } from './calculator';
import { ContactSectionComponent } from './contact-section';
import { DepthMotionDirective } from './depth-motion';
import { FeaturedServicesComponent } from './featured-services';
import { GalleryComponent } from './gallery';
import { l, phases } from './business';
import { SiteState } from './site-state';

@Component({
  imports: [RouterLink, LucideAngularModule, CalculatorComponent, ContactSectionComponent,
    FeaturedServicesComponent, GalleryComponent, DepthMotionDirective],
  templateUrl: './home.html',
})
export class HomeComponent {
  readonly site = inject(SiteState);
  readonly phases = phases;
  readonly selectedFilm = signal(0);
  readonly filmError = signal(false);
  private playbackAttempt = 0;
  readonly started = signal(false);
  readonly currentFilm = computed(() => this.site.assets.films[this.selectedFilm()]);
  readonly questions = [
    {
      question: l('What do I need for a solar estimate?', 'சூரிய மின் மதிப்பீட்டுக்கு என்ன தேவை?'),
      answer: l('Bring a recent electricity bill, an idea of your available roof space and a list of the equipment you want to power.',
        'சமீபத்திய மின் கட்டணம், கிடைக்கும் மேற்கூரை இடம் மற்றும் இயக்க வேண்டிய சாதனங்களின் பட்டியலைக் கொண்டு வாருங்கள்.'),
    },
    {
      question: l('Can solar keep my appliances running during an outage?', 'மின் தடையின்போது சூரிய மின்சாரம் சாதனங்களை இயக்குமா?'),
      answer: l('Backup depends on the inverter, battery and circuits you choose. Tell us which appliances you need to keep running and for how long.',
        'மின்காப்பு இன்வெர்ட்டர், மின்கலம் மற்றும் மின்சுற்றுகளைப் பொறுத்தது. எந்தச் சாதனங்களை எவ்வளவு நேரம் இயக்க வேண்டும் என்பதைச் சொல்லுங்கள்.'),
    },
    {
      question: l('Where can I check rooftop subsidy eligibility?', 'மேற்கூரை மானியத் தகுதியை எங்கு சரிபார்க்கலாம்?'),
      answer: l('Check the PM Surya Ghar national portal for the latest residential eligibility and application requirements.',
        'சமீபத்திய வீட்டுத் தகுதி மற்றும் விண்ணப்பத் தேவைகளை PM Surya Ghar தேசிய இணையதளத்தில் பாருங்கள்.'),
    },
  ];

  playFilm(index: number, player: HTMLVideoElement) {
    const attempt = ++this.playbackAttempt;
    this.filmError.set(false);
    if (index !== this.selectedFilm()) {
      this.selectedFilm.set(index);
      player.src = this.site.assets.films[index].src;
    }

    void player.play().catch(() => {
      if (attempt === this.playbackAttempt) this.filmError.set(true);
    });
  }

  constructor() {
    afterNextRender(() => this.started.set(true));
    effect(() => {
      if (this.started()) void this.site.loadPlaces(this.site.language());
    });
  }
}
