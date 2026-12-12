import { DatePipe } from '@angular/common';
import { Component, afterNextRender, computed, signal } from '@angular/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { business, products, projectCategories, services, statuses, type Photo } from './business';
import { defaultAssumptions } from './solar';

type Kind = 'product' | 'service' | 'project';
type Entry = { id: string; status: string; name: string; phone: string; email: string; city: string; property?: string; service: string; product: string; bill: number | null; message: string; created_at: string };
type Row = { kind: Kind | 'settings'; slug: string; data: Record<string, unknown>; published: boolean };
const localFields = ['title', 'description', 'benefit', 'specifications', 'place', 'requirement', 'solution', 'photoDescription'] as const;
const slugPattern = /^[a-z0-9][a-z0-9-]{0,79}$/;

@Component({
  imports: [DatePipe],
  templateUrl: './admin.html',
})
export class AdminComponent {
  readonly state = signal<'starting' | 'locked' | 'ready' | 'unavailable'>('starting');
  readonly tab = signal('Enquiries');
  readonly message = signal('');
  readonly busy = signal(false);
  readonly query = signal('');
  readonly filter = signal('');
  readonly statusNames = statuses;
  readonly entries = signal<Entry[]>([]);
  readonly rows = signal<Row[]>([]);
  readonly days = signal<{ day: string; views: number }[]>([]);
  readonly filtered = computed(() => {
    const q = this.query().toLowerCase().trim();
    return this.entries().filter((entry) => (!this.filter() || this.filter() === entry.status) &&
      (!q || [entry.name, entry.phone, entry.email, entry.city, entry.property || '', entry.service, entry.product].some((value) => value.toLowerCase().includes(q))));
  });
  readonly count = computed(() => this.days().reduce((sum, day) => sum + Number(day.views), 0));
  readonly rowKind = signal<Kind>('service');
  readonly rowSlug = signal('');
  readonly presets = computed(() => {
    const kind = this.rowKind();
    const seed = kind === 'service' ? services : kind === 'product' ? products : [];
    const all = new Set(seed.map((item) => item.slug));
    this.rows().filter((row) => row.kind === kind).forEach((row) => all.add(row.slug));
    return Array.from(all);
  });
  readonly record = computed(() => {
    const kind = this.rowKind();
    const slug = this.rowSlug();
    const saved = this.rows().find((row) => row.kind === kind && row.slug === slug);
    if (saved) return saved;
    const seed = (kind === 'service' ? services : products).find((item) => item.slug === slug);
    return { slug, data: seed || {}, published: false } as { slug: string; data: Record<string, unknown>; published: boolean };
  });
  readonly options = computed(() => this.rowKind() === 'project' ? Object.keys(projectCategories) : ['solar', 'heating', 'power', 'water']);
  readonly formFields = computed(() => this.rowKind() === 'project'
    ? ['title', 'place', 'requirement', 'solution', 'photoDescription'] as const
    : this.rowKind() === 'product'
      ? ['title', 'description', 'benefit', 'specifications'] as const
      : ['title', 'description', 'benefit'] as const);
  readonly businessInputs = ['phone', 'address', 'addressTa', 'hours', 'hoursTa', 'whatsapp'] as const;
  readonly assumptionInputs = Object.keys(defaultAssumptions) as (keyof typeof defaultAssumptions)[];
  readonly businessValues = computed(() => ({ ...business, ...this.setting('business') }));
  readonly calculatorValues = computed(() => ({ ...defaultAssumptions, costPerKw: 0, ...this.setting('calculator') }));
  readonly photos = computed(() => (this.record().data['photos'] || []) as Photo[]);
  private client?: SupabaseClient;

  constructor() { afterNextRender(() => { void this.connect(); }); }

  async connect() {
    try {
      const response = await fetch('/api/config', { cache: 'no-store' });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
      const { url, publishable } = await response.json();
      this.client = createClient(url, publishable, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false } });
      this.client.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') { this.entries.set([]); this.rows.set([]); this.days.set([]); this.state.set('locked'); }
      });
      this.state.set('locked');
    } catch { this.state.set('unavailable'); }
  }

  async signIn(event: SubmitEvent) {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    await this.action(async () => {
      const login = await this.client!.auth.signInWithPassword({ email: String(data.get('email')), password: String(data.get('password')) });
      if (login.error) throw new Error('Sign-in failed. Check your credentials.');
      const access = await this.client!.rpc('is_site_admin');
      if (access.error || !access.data) {
        await this.client!.auth.signOut();
        throw new Error('This account has no owner access.');
      }
      await this.refresh();
      this.state.set('ready');
      (event.target as HTMLFormElement).reset();
    });
  }
  async signOut() { await this.client?.auth.signOut(); this.message.set(''); }
  async refresh() {
    const [enquiries, content, visits] = await Promise.all([
      this.client!.from('enquiries').select('*').order('created_at', { ascending: false }).limit(1000),
      this.client!.from('site_content').select('*').order('slug'),
      this.client!.from('daily_visits').select('day,views').order('day', { ascending: false }).limit(30),
    ]);
    if (enquiries.error || content.error || visits.error) throw new Error('Dashboard data could not be loaded.');
    this.entries.set(enquiries.data);
    this.rows.set(content.data);
    this.days.set(visits.data);
  }
  async setStatus(entry: Entry, event: Event) {
    const input = event.target as HTMLSelectElement;
    await this.action(async () => {
      const status = input.value;
      if (!statuses.some((item) => item === status)) return;
      const { data, error } = await this.client!.from('enquiries').update({ status }).eq('id', entry.id).select('id').single();
      if (error || !data) { input.value = entry.status; throw new Error('Status could not be saved.'); }
      this.entries.update((entries) => entries.map((item) => item.id === entry.id ? { ...item, status } : item));
      this.message.set('Status updated.');
    });
  }
  exportCsv() {
    const columns: (keyof Entry)[] = ['created_at','name','phone','email','city','property','service','product','bill','message','status'];
    const csv = (value: unknown) => {
      const text = String(value ?? '');
      const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const content = columns.join(',') + '\r\n' + this.filtered().map((entry) => columns.map((key) => csv(entry[key])).join(',')).join('\r\n');
    const uri = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = uri; link.download = 'solar-enquiries.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(uri), 1000);
  }
  setKind(event: Event) { this.rowKind.set((event.target as HTMLSelectElement).value as Kind); this.rowSlug.set(''); }
  setSlug(event: Event) { this.rowSlug.set((event.target as HTMLSelectElement).value); }
  localValue(field: typeof localFields[number], lang: 'en' | 'ta') {
    const value = this.record().data[field] as { en: string; ta: string } | undefined;
    return value?.[lang] || '';
  }
  faqValue(key: 'question' | 'answer', lang: 'en' | 'ta') {
    const values = this.record().data['faq'] as { question: { en: string; ta: string }; answer: { en: string; ta: string } }[] | undefined;
    return values?.[0]?.[key]?.[lang] || '';
  }
  removePhoto(src: string) {
    void this.action(async () => {
      const photos = this.photos().filter((photo) => photo.src !== src);
      await this.save({ kind: 'project', slug: this.rowSlug(), published: this.record().published && photos.length > 0,
        data: { ...this.record().data, photos } });
    });
  }
  async saveRecord(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const values = new FormData(form);
    await this.action(async () => {
      const get = (key: string) => String(values.get(key) || '').trim();
      const localized = (name: string) => ({ en: get(name + 'En'), ta: get(name + 'Ta') });
      const kind = this.rowKind();
      const slug = this.rowSlug() || get('slug');
      if (!slugPattern.test(slug)) throw new Error('Enter a valid URL slug.');
      const category = get('category');
      const published = values.has('published');
      const data: Record<string, unknown> = { title: localized('title'), category };
      const file = values.get('photo');
      const newPhoto = file instanceof File && file.size > 0;
      if (newPhoto && !values.has('permission')) throw new Error('Confirm the photo is approved for public use.');
      if (kind === 'project') {
        const alt = localized('photoDescription');
        if (newPhoto && (!alt.en || !alt.ta)) throw new Error('Describe the photo in both languages.');
        const photos = [...this.photos()];
        if (newPhoto) {
          const src = await this.upload(file);
          if (!photos.some((photo) => photo.src === src)) photos.push({ src, alt, category });
        }
        if (published && !photos.length) throw new Error('Add an approved installation photo before publishing.');
        Object.assign(data, { place: localized('place'), capacity: get('capacity'), requirement: localized('requirement'), solution: localized('solution'), photos });
      } else {
        const defaults: Record<string, string> = { solar: 'sun', heating: 'droplets', water: 'waves', power: 'battery-charging' };
        const image = newPhoto ? await this.upload(file) : this.record().data['image'] || '';
        Object.assign(data, { description: localized('description'), benefit: localized('benefit'), icon: this.record().data['icon'] || defaults[category], image });
        if (kind === 'product' && get('specificationsEn') && get('specificationsTa')) data['specifications'] = localized('specifications');
        if (kind === 'service' && ['questionEn','questionTa','answerEn','answerTa'].every((key) => get(key))) {
          data['faq'] = [{ question: localized('question'), answer: localized('answer') }];
        }
      }
      await this.save({ kind, slug, data, published });
      this.rowSlug.set(slug);
      const photoInput = form.querySelector<HTMLInputElement>('input[type="file"]');
      if (photoInput) photoInput.value = '';
    });
  }
  async saveSettings(event: SubmitEvent, slug: 'business' | 'calculator') {
    event.preventDefault();
    const values = new FormData(event.target as HTMLFormElement);
    await this.action(async () => {
      const data: Record<string, unknown> = { ...this.setting(slug) };
      if (slug === 'calculator') {
        for (const key of this.assumptionInputs) {
          const number = Number(values.get(key));
          if (!Number.isFinite(number) || number < 0 || (key !== 'costPerKw' && number === 0)) throw new Error('Use positive calculator assumptions, or zero to omit pricing.');
          data[key] = number;
        }
      } else {
        for (const key of this.businessInputs) data[key] = String(values.get(key) || '').trim();
        const whatsapp = String(data['whatsapp']).replace(/\D/g, '');
        if (whatsapp && !/^[1-9]\d{9,14}$/.test(whatsapp)) throw new Error('Use the confirmed WhatsApp number including country code.');
        if (!/^\+?\d{10,15}$/.test(String(data['phone']).replace(/[\s-]/g, ''))) throw new Error('Use a valid phone number.');
        for (const field of ['hero', 'storefront', 'logo']) {
          const file = values.get(field);
          if (!(file instanceof File) || !file.size) continue;
          if (!values.has('permission')) throw new Error('Confirm you have publishing rights for these photos.');
          data[field] = await this.upload(file);
        }
      }
      await this.save({ kind: 'settings', slug, data, published: true });
    });
  }
  private setting(slug: string) { return this.rows().find((row) => row.kind === 'settings' && row.slug === slug)?.data || {}; }
  private async save(row: Row) {
    const { error } = await this.client!.from('site_content').upsert(row);
    if (error) throw new Error('Content could not be saved.');
    this.rows.update((rows) => [...rows.filter((item) => item.kind !== row.kind || item.slug !== row.slug), row]);
    this.message.set(row.published ? 'Published successfully.' : 'Draft saved.');
  }
  private async upload(file: File) {
    if (file.size > 20 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP under 20 MB.');
    let bitmap;
    try { bitmap = await createImageBitmap(file); } catch { throw new Error('The file could not be decoded as an image.'); }
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const webp = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', .9));
    if (!webp || webp.type !== 'image/webp') throw new Error('The browser could not create a WebP image.');
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', await webp.arrayBuffer()));
    const path = Array.from(hash, (byte) => byte.toString(16).padStart(2,'0')).join('') + '.webp';
    const bucket = this.client!.storage.from('site-photos');
    const { error } = await bucket.upload(path, webp, { contentType: 'image/webp', cacheControl: '3600' });
    if (error && !('statusCode' in error && String(error.statusCode) === '409')) throw new Error('The photo could not be uploaded.');
    return bucket.getPublicUrl(path).data.publicUrl;
  }
  private async action(work: () => Promise<void>) {
    if (this.busy()) return;
    this.message.set('');
    this.busy.set(true);
    try { await work(); }
    catch (error) { this.message.set(error instanceof Error ? error.message : 'Something went wrong.'); }
    finally { this.busy.set(false); }
  }
}
