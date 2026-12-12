import { Directive, DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';

@Directive({ selector: '[solarDepth]' })
export class DepthMotionDirective {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroy = inject(DestroyRef);
  private readonly zone = inject(NgZone);

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.trackPointer()));
  }

  private trackPointer() {
    const element = this.element;
    const browser = element.ownerDocument.defaultView;
    if (!browser) return;

    const motion = browser.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const reset = () => {
      if (frame) browser.cancelAnimationFrame(frame);
      frame = 0;
      element.style.removeProperty('--depth-x');
      element.style.removeProperty('--depth-y');
    };

    element.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !motion.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;

      frame = browser.requestAnimationFrame(() => {
        frame = 0;
        const bounds = element.getBoundingClientRect();
        element.style.setProperty('--depth-x', String((pointerX - bounds.left) / bounds.width * 2 - 1));
        element.style.setProperty('--depth-y', String((pointerY - bounds.top) / bounds.height * 2 - 1));
      });
    }, options);

    element.addEventListener('pointerleave', reset, options);
    element.addEventListener('pointercancel', reset, options);
    motion.addEventListener('change', reset, options);
    this.destroy.onDestroy(() => {
      controller.abort();
      reset();
    });
  }
}
