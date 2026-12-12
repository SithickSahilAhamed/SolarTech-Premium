import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideAngularModule } from 'lucide-angular';
import { products, services } from './business';
import { SiteState } from './site-state';

@Component({
  selector: 'solar-enquiry',
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './enquiry.html',
})
export class EnquiryComponent {
  readonly site = inject(SiteState);
  readonly ready = signal(false);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
  readonly status = signal<'idle' | 'sending' | 'ok' | 'invalid' | 'limit' | 'error'>('idle');
  readonly options = computed(() => this.site.catalog('service', services));
  readonly product = computed(() => this.site.catalog('product', products).find((item) => item.slug === this.params().get('product')));
  readonly selection = computed(() => this.params().get('service') || (this.product() ? 'other' : ''));
  private id?: string;

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  async submit(event: SubmitEvent) {
    event.preventDefault();
    if (this.status() === 'sending') return;
    const form = event.target as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form));
    this.id ||= crypto.randomUUID();
    this.status.set('sending');
    try {
      const result = await fetch('/api/enquiries', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, consent: data['consent'] === 'yes', id: this.id, product: this.product()?.slug || '' }),
      });
      if (result.ok && result.headers.get('content-type')?.includes('application/json') && (await result.json()).received === true) {
        this.status.set('ok'); this.id = undefined; form.reset();
      } else {
        this.status.set(result.status === 429 ? 'limit' : result.status === 400 ? 'invalid' : 'error');
      }
    } catch { this.status.set('error'); }
  }
}
