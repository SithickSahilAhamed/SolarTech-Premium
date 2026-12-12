import { DecimalPipe } from '@angular/common';
import { Component, afterNextRender, computed, inject, input, signal } from '@angular/core';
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
  readonly example = input(0);
  readonly input = signal<SolarInput | null | undefined>(undefined);
  readonly estimateInput = computed(() => this.input() === undefined && this.example() > 0
    ? { bill: this.example(), units: 0, tariff: 0, property: 'Residential', roof: 0, budget: 0 }
    : this.input());
  readonly invalid = signal(false);
  readonly ready = signal(false);
  readonly result = computed(() => {
    const value = this.estimateInput();
    return value ? calculateSolar(value, this.site.assumptions()) : null;
  });
  readonly chat = computed(() => {
    const result = this.result();
    const data = this.estimateInput();
    return result && data ? this.site.whatsapp([
      'Hello HI TECH SOLAR ENERGY SOLUTION, I would like a rooftop solar consultation.',
      'Property: ' + data.property + '. Estimated system: ' + result.capacity + ' kW.',
      'Monthly bill: ₹' + data.bill + '. Reported consumption: ' + (data.units || 'unknown') + ' kWh.',
      'Roof: ' + (data.roof || 'unknown') + ' sq ft. Budget: ₹' + (data.budget || 'not set') + '.',
    ].join(' ')) : '';
  });

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  calculate(event: Event) {
    event.preventDefault();
    const element = event.currentTarget as HTMLFormElement;
    if (element.querySelector(':invalid')) { this.input.set(null); return; }
    const form = new FormData(element);
    const bill = Number(form.get('bill'));
    const units = Number(form.get('units'));
    if (!bill && !units) { this.invalid.set(event.type === 'submit'); this.input.set(null); return; }
    this.invalid.set(false);
    this.input.set({ bill, units, tariff: Number(form.get('tariff')), property: String(form.get('property')),
      roof: Number(form.get('roof')), budget: Number(form.get('budget')) });
  }

  reset() {
    this.input.set(undefined);
    this.invalid.set(false);
  }
}
