import { expect, test } from '@playwright/test';

const data = '/assets/images/hero/rooftop-diagram.webp';
const localized = (en: string) => ({ en, ta: 'சோதனை' });

test('public navigation, metadata, assets, responsive layout and Tamil', async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error' && /hydration|Content Security Policy/.test(message.text())) errors.push(message.text()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Smart Solar Solutions for Homes & Businesses/i);
  await expect(page.locator('.hero-visual img')).toHaveAttribute('src', /rooftop-hero\.webp/);
  await expect(page.locator('.hero-visual img')).toHaveJSProperty('naturalWidth', 1600);
  await expect(page.locator('.hero-visual img')).toHaveJSProperty('complete', true);
  await expect(page.locator('#local-business')).toHaveCount(1);
  if (isMobile) await page.getByRole('button', { name: 'Toggle menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Services' })).toBeVisible();
  if (isMobile) await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('contentinfo').getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveTitle(/Solar Products/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', '/products');
  await page.getByRole('searchbox', { name: 'Search products' }).fill('batteries');
  await expect(page.getByRole('heading', { name: 'Solar Batteries', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Solar Panels', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Water Heating' }).click();
  await expect(page.getByRole('status')).toContainText('No products');
  await page.getByRole('button', { name: 'Read in Tamil' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang','ta');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('சூரிய மின் பொருட்கள்');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang','ta');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual((page.viewportSize()?.width || 0) + 1);
  expect(errors).toEqual([]);
});

test('calculator, service deep links, enquiry response and contact channels', async ({ page }) => {
  await page.route('**/api/content', (route) => route.fulfill({ json: [{ kind: 'settings', slug: 'business', data: { whatsapp: '+919000000000' } }] }));
  await page.goto('/solar-calculator');
  await page.getByRole('button', { name: 'Calculate Savings' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter a monthly bill');
  await page.getByRole('spinbutton', { name: 'Monthly bill (₹)' }).fill('2400');
  await page.getByLabel('Available roof').fill('180');
  await expect(page.locator('.calc-capacity')).toHaveText('1.8 kW');
  await expect(page.getByRole('link', { name: 'Send estimate on WhatsApp' })).toHaveAttribute('href', /wa.me\/919000000000/);
  await page.goto('/services/residential-rooftop-solar');
  await page.getByRole('link', { name: 'Request a Quote' }).click();
  await expect(page.getByLabel('Required service')).toHaveValue('residential-rooftop-solar');
  await expect(page.getByRole('link', { name: 'Call Now' })).toHaveAttribute('href','tel:+919843528391');
  await expect(page.getByTitle('Google Maps shop location')).toHaveAttribute('src', /google.com\/maps\/embed/);
  await page.getByLabel('Full name').fill('Fixture Customer');
  await page.getByLabel('Mobile number').fill('+919000000000');
  await page.getByLabel('City or village').fill('Vaniyambadi');
  await page.getByLabel('Property type').selectOption('residential');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Request My Solar Quote' }).click();
  await expect(page.getByRole('alert')).toContainText('couldn’t send');
  await page.route('**/api/enquiries', async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ name: 'Fixture Customer', consent: true, service: 'residential-rooftop-solar', property: 'residential' });
    await route.fulfill({ status: 201, json: { received: true } });
  });
  await page.getByRole('button', { name: 'Request My Solar Quote' }).click();
  await expect(page.getByRole('status')).toContainText('Your enquiry was received');
});

test('gallery filtering, approved project detail, photo controls and Google Maps links', async ({ page, isMobile }) => {
  await page.route('**/api/content', (route) => route.fulfill({ json: [
    { kind: 'project', slug: 'demo-for-test', data: { title: localized('Browser fixture project'), category: 'residential', place: localized('Fixture locality'),
      requirement: localized('Fixture requirements'), solution: localized('Fixture solution'), capacity: '', photos: [
        { src: data, alt: localized('First fixture photo'), category: 'residential' },
        { src: data, alt: localized('Second fixture photo'), category: 'residential' },
      ] } },
  ] }));
  await page.goto('/projects');
  await page.getByRole('button', { name: /First fixture photo/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  if (isMobile) {
    const session = await page.context().newCDPSession(page);
    const box = await dialog.locator('.viewer-image').boundingBox();
    expect(box).toBeTruthy();
    const y = Math.round(box!.y + box!.height / 2);
    const right = Math.round(box!.x + box!.width * .7);
    const left = Math.round(box!.x + box!.width * .3);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: right, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: left, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(dialog.getByRole('img')).toHaveAttribute('alt','Second fixture photo');
    await dialog.getByRole('button', { name: 'Previous image' }).click();
  }
  await dialog.getByRole('button', { name: 'Zoom in' }).click();
  await expect(dialog.getByRole('img')).toHaveAttribute('style', /scale\(1.5\)/);
  await dialog.getByRole('button', { name: 'Next image' }).click();
  await expect(dialog.getByRole('img')).toHaveAttribute('alt','Second fixture photo');
  if (isMobile) await dialog.getByRole('button', { name: 'Close preview' }).click();
  else await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await page.getByRole('button', { name: 'Commercial', exact: true }).click();
  await expect(page.getByText('No project photos available here yet')).toBeVisible();
  await expect(page.getByRole('link', { name: /View the original photos/ })).toHaveAttribute('href', /CIABIhDWl3sYjUXnRWXZSPzbMX5-/);
  await page.getByRole('button', { name: 'Residential', exact: true }).click();
  await page.getByRole('link', { name: 'Browser fixture project' }).click();
  await expect(page.getByText('Fixture locality')).toBeVisible();
  await page.goto('/reviews');
  await expect(page.getByText('122 reviews · checked')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read More Reviews' })).toHaveAttribute('href', /google.com\/maps\//);
  await expect(page.getByRole('link', { name: 'Write a Review' })).toHaveAttribute('href',/ChIJF4NCkoiprTsRXKxux2Csuew/);
  await page.goto('/admin');
  await expect(page.getByRole('status')).toHaveText('The dashboard requires a configured Supabase project.');
});

test('owner access denies ordinary accounts and supports status changes and CSV export', async ({ page }) => {
  let approved = false;
  let updated = false;
  const user = { id: '737bec55-9f36-4736-8970-d6940167cb55', aud: 'authenticated', role: 'authenticated', email: 'owner@example.invalid' };
  const entry = { id: '634995c9-cc34-4f11-8003-e0376fe0baf9', name: 'Browser Test Customer', phone: '+919000000000',
    email: '', city: 'Fixture city', service: 'other', product: '', bill: null, message: '=fixture_formula',
    status: 'New', created_at: '2026-12-12T04:00:00.000Z' };
  await page.route('**/api/config', (route) => route.fulfill({ json: { url: 'https://fixture.supabase.co', publishable: 'fixture' } }));
  await page.route('https://fixture.supabase.co/**', async (route) => {
    const request = route.request(), path = new URL(request.url()).pathname;
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-methods': '*', 'access-control-allow-headers': '*' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (path.endsWith('/token')) return route.fulfill({ headers, json: { user, access_token: 'fixture-access', refresh_token: 'fixture-refresh', expires_in: 3600, token_type: 'bearer' } });
    if (path.endsWith('/is_site_admin')) return route.fulfill({ headers, json: approved });
    if (path.endsWith('/enquiries') && request.method() === 'PATCH') {
      expect(request.postDataJSON()).toEqual({ status: 'Contacted' });
      updated = true;
      return route.fulfill({ headers, json: { id: entry.id } });
    }
    if (path.endsWith('/enquiries')) return route.fulfill({ headers, json: [entry] });
    if (path.endsWith('/logout')) return route.fulfill({ status: 204, headers });
    return route.fulfill({ headers, json: [] });
  });
  await page.goto('/admin');
  const signIn = async () => {
    await page.getByLabel('Email').fill('owner@example.invalid');
    await page.getByLabel('Password').fill('browser-fixture-password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  };
  await signIn();
  await expect(page.getByRole('status')).toHaveText('This account has no owner access.');
  await expect(page.getByRole('table')).toHaveCount(0);
  approved = true;
  await signIn();
  await expect(page.getByRole('table')).toContainText('Browser Test Customer');
  await page.getByRole('combobox', { name: 'Status for Browser Test Customer' }).selectOption('Contacted');
  await expect(page.getByRole('status')).toHaveText('Status updated.');
  expect(updated).toBe(true);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export filtered CSV' }).click();
  const saved = await download;
  expect(saved.suggestedFilename()).toBe('solar-enquiries.csv');
  const stream = await saved.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString('utf8')).toContain('"\'=fixture_formula"');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('table')).toHaveCount(0);
});

test('featured services, installation video filmstrip and estimate controls', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'View Services' }).click();
  await expect(page).toHaveURL(/#solutions$/);
  const showcase = page.getByRole('region', { name: 'Featured Solar Services' });
  await showcase.getByRole('button', { name: 'Solar Water Heating' }).click();
  await expect(showcase.getByRole('heading', { name: 'Solar Water Heating' })).toBeVisible();
  await expect(showcase.getByRole('img')).toHaveAttribute('src', /solar-water-heater/);

  const footage = page.getByRole('region', { name: 'See the equipment up close.' });
  const player = footage.locator('video');
  const inverter = footage.getByRole('button', { name: 'Inverter installation' });
  const heater = footage.getByRole('button', { name: 'Solar water heater' });
  await expect(player).toHaveJSProperty('paused', true);
  if (isMobile) await inverter.tap();
  else {
    await expect(inverter).toBeEnabled();
    await inverter.press('Enter');
  }
  await expect(inverter).toHaveAttribute('aria-pressed', 'true');
  await expect(heater).toHaveAttribute('aria-pressed', 'false');
  await expect(player).toHaveAttribute('src', /inverter-walkthrough\.mp4/);
  await expect.poll(() => player.evaluate((video) => (video as HTMLVideoElement).currentTime)).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await heater.click();
  await expect(heater).toHaveAttribute('aria-pressed', 'true');
  await expect(heater).toHaveCSS('transform', 'none');
  await expect(player).toHaveAttribute('src', /water-heater-walkthrough\.mp4/);
  await expect.poll(() => player.evaluate((video) => (video as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await player.evaluate((video) => (video as HTMLVideoElement).pause());

  await expect(page.locator('.calc-capacity')).toHaveText('2.7 kW');
  await page.getByRole('slider', { name: 'Adjust monthly bill' }).fill('4800');
  await expect(page.getByRole('spinbutton', { name: 'Monthly bill (₹)' })).toHaveValue('4800');
  await expect(page.locator('.calc-capacity')).toHaveText('5 kW');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByRole('spinbutton', { name: 'Monthly bill (₹)' })).toHaveValue('2500');
  await expect(page.locator('.calc-capacity')).toHaveText('2.7 kW');
  await page.setViewportSize({ width: 320, height: 740 });
  await page.getByRole('button', { name: 'Read in Tamil' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('photo depth follows a mouse and stays still with touch or reduced motion', async ({ page, isMobile }) => {
  await page.goto('/');
  const hero = page.locator('.cinematic-hero');
  const photo = hero.locator('img');
  const horizontalDepth = () => hero.evaluate((section) => section.style.getPropertyValue('--depth-x'));
  const bounds = (await hero.boundingBox())!;
  const x = bounds.x + bounds.width * .78;
  const y = bounds.y + bounds.height * .32;

  if (isMobile) {
    await hero.dispatchEvent('pointermove', { pointerType: 'touch', clientX: x, clientY: y });
    await expect(photo).toHaveCSS('transform', 'none');
    expect(await horizontalDepth()).toBe('');
    return;
  }

  await expect.poll(async () => {
    await page.mouse.move(x - 1, y);
    await page.mouse.move(x, y);
    return Number(await horizontalDepth());
  }).toBeGreaterThan(.4);
  await expect(photo).not.toHaveCSS('transform', 'none');
  await page.mouse.move(x, 1);
  await expect.poll(horizontalDepth).toBe('');

  await page.mouse.move(x, y);
  await expect.poll(async () => Number(await horizontalDepth())).toBeGreaterThan(.4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(horizontalDepth).toBe('');
  await page.mouse.move(x + 10, y);
  await expect(photo).toHaveCSS('transform', 'none');
  expect(await horizontalDepth()).toBe('');
});
