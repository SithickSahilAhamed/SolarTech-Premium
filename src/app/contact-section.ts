import { Component, inject, input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { directions } from './business';
import { EnquiryComponent } from './enquiry';
import { SiteState } from './site-state';

@Component({
  selector: 'solar-contact',
  imports: [EnquiryComponent, LucideAngularModule],
  templateUrl: './contact-section.html',
})
export class ContactSectionComponent {
  readonly site = inject(SiteState);
  readonly includeMap = input(false);
  readonly directions = directions;
}
