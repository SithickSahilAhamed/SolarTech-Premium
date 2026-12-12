import { Component, ElementRef, ViewChild, computed, inject, input, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Photo } from './business';
import { SiteState } from './site-state';

@Component({
  selector: 'solar-gallery',
  imports: [LucideAngularModule],
  templateUrl: './gallery.html',
})
export class GalleryComponent {
  readonly photos = input.required<Photo[]>();
  readonly google = input(false);
  readonly site = inject(SiteState);
  readonly previewOpen = signal(false);
  readonly active = signal(0);
  readonly current = computed(() => this.photos()[this.active()]);
  readonly zoom = signal(1);
  readonly offset = signal({ x: 0, y: 0 });
  @ViewChild('viewer', { static: true }) private viewer!: ElementRef<HTMLDialogElement>;
  private origin?: HTMLElement;
  private points = new Map<number, { x: number; y: number }>();
  private start?: { x: number; y: number };
  private pinch = 0;
  private multitouch = false;

  open(index: number, target: EventTarget | null) {
    this.origin = target instanceof HTMLElement ? target.closest('button') || target : undefined;
    this.active.set(index);
    this.reset();
    this.previewOpen.set(true);
    this.viewer.nativeElement.showModal();
  }
  close() { this.viewer.nativeElement.close(); }
  restoreFocus() { this.previewOpen.set(false); this.origin?.focus(); this.points.clear(); }
  change(direction: number) {
    const length = this.photos().length;
    if (!length) return;
    this.active.update((current) => (current + direction + length) % length);
    this.reset();
  }
  reset() { this.zoom.set(1); this.offset.set({ x: 0, y: 0 }); }
  adjust(value: number) {
    this.zoom.set(Math.max(1, Math.min(4, value)));
    if (this.zoom() === 1) this.offset.set({ x: 0, y: 0 });
  }
  key(event: KeyboardEvent) {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (delta) { event.preventDefault(); this.change(delta); }
    if (event.key === '+' || event.key === '=') this.adjust(this.zoom() + .5);
    if (event.key === '-') this.adjust(this.zoom() - .5);
  }
  pointerDown(event: PointerEvent) {
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    this.points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.points.size === 1) { this.start = { x: event.clientX, y: event.clientY }; this.multitouch = false; }
    if (this.points.size === 2) { this.pinch = this.distance(); this.multitouch = true; }
  }
  pointerMove(event: PointerEvent) {
    const previous = this.points.get(event.pointerId);
    if (!previous) return;
    this.points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.points.size >= 2) {
      const distance = this.distance();
      if (this.pinch > 1 && distance > 1) this.adjust(this.zoom() * distance / this.pinch);
      this.pinch = distance;
    } else if (this.zoom() > 1) {
      const bound = (this.zoom() - 1) * 300;
      const clamp = (value: number) => Math.max(-bound, Math.min(bound, value));
      this.offset.update(({ x, y }) => ({ x: clamp(x + event.clientX - previous.x), y: clamp(y + event.clientY - previous.y) }));
    }
  }
  pointerUp(event: PointerEvent) {
    if (this.start && !this.multitouch && this.zoom() === 1 && event.type === 'pointerup') {
      const delta = event.clientX - this.start.x;
      if (Math.abs(delta) > 60 && Math.abs(event.clientY - this.start.y) < 80) this.change(delta < 0 ? 1 : -1);
    }
    this.points.delete(event.pointerId);
    this.pinch = 0;
  }
  private distance() {
    const [first, second] = Array.from(this.points.values());
    return first && second ? Math.hypot(second.x - first.x, second.y - first.y) : 0;
  }
}
