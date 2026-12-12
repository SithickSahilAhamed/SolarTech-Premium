import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { SiteState } from './site-state';
import { calculateSolar, type SolarInput } from './solar';

@Component({
  selector: 'solar-calculator',
  imports: [DecimalPipe, RouterLink, LucideAngularModule],
  templateUrl: './calculator.html',
})
export class CalculatorComponent {
  readonly site = inject(SiteState);
  readonly input = signal<SolarInput | null>(null);
  readonly invalid = signal(false);
  readonly result = computed(() => {
    const value = this.input();
    return value ? calculateSolar(value, this.site.assumptions()) : null;
  });
  readonly chat = computed(() => {
    const result = this.result();
    const data = this.input();
    return result && data ? this.site.whatsapp([
      'Hello HI TECH SOLAR ENERGY SOLUTION, I would like a rooftop solar consultation.',
      'Property: ' + data.property + '. Estimated system: ' + result.capacity + ' kW.',
      'Monthly bill: ₹' + data.bill + '. Reported consumption: ' + (data.units || 'unknown') + ' kWh.',
      'Roof: ' + (data.roof || 'unknown') + ' sq ft. Budget: ₹' + (data.budget || 'not set') + '.',
    ].join(' ')) : '';
  });

  calculate(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    const bill = Number(form.get('bill'));
    const units = Number(form.get('units'));
    if (!bill && !units) { this.invalid.set(true); this.input.set(null); return; }
    this.invalid.set(false);
    this.input.set({ bill, units, tariff: Number(form.get('tariff')), property: String(form.get('property')),
      roof: Number(form.get('roof')), budget: Number(form.get('budget')) });
  }
}
