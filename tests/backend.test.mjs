import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { calculateSolar, defaultAssumptions } from '../src/app/solar.ts';
import { validateEnquiry } from '../netlify/lib/validation.mjs';
import enquiry from '../netlify/functions/enquiries.mjs';
import places from '../netlify/functions/places.mjs';
import photo from '../netlify/functions/place-photo.mjs';

const sample = (updates = {}) => ({ id: randomUUID(), name: 'Test Customer', city: 'Vaniyambadi', email: 'test@example.invalid',
  phone: '+91 90000 00000', service: 'residential-rooftop-solar', product: '', bill: '2400', message: 'Testing enquiry delivery.', consent: true, ...updates });

test('solar calculation uses kWh first, caps savings and respects both limits', () => {
  const base = { bill: 2400, units: 0, tariff: 8, property: 'Residential', roof: 0, budget: 0 };
  const expected = calculateSolar(base, defaultAssumptions);
  assert.deepEqual(expected, { capacity: 2.5, month: 300, annual: 3600, savings: 2400, annualSavings: 28800, displaced: 3600, cost: 162500,
    payback: 162500 / 28800, constrained: false });
  const limited = calculateSolar({ ...base, units: 1200, roof: 400, budget: 130000 }, defaultAssumptions);
  assert.equal(limited.capacity, 2);
  assert.equal(limited.constrained, true);
  assert.equal(calculateSolar({ ...base, units: 55 }, defaultAssumptions).savings, 440);
  assert.equal(calculateSolar({ ...base, roof: 4 }, defaultAssumptions).capacity, 0);
});

test('server validates consent, contact details and bounded input', () => {
  assert.equal(validateEnquiry(sample()).phone, '+919000000000');
  assert.equal(validateEnquiry(sample({ bill: '' })).bill, null);
  for (const update of [{ consent: false }, { bill: '-1' }, { bill: '1e5' }, { phone: '555' }, { email: 'x@' }, { name: 'x' }, { message: 'x'.repeat(2001) }]) {
    assert.equal(validateEnquiry(sample(update)), null);
  }
});

test('unconfigured services fail safely and enquiry rejects cross-origin submissions', async () => {
  const url = 'https://test.example/api/enquiries';
  const bad = new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://another.example' }, body: JSON.stringify(sample()) });
  assert.equal((await enquiry(bad, { ip: '198.51.100.4' })).status, 400);
  const request = new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sample()) });
  assert.equal((await enquiry(request, {})).status, 503);
});

test('the enquiry endpoint calls the PostgreSQL RPC and translates save and rate-limit responses', async () => {
  const originalFetch = globalThis.fetch;
  const settings = {
    SUPABASE_URL: 'https://fixture.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'fixture-service-key',
    ENQUIRY_RATE_SECRET: 'fixture-rate-key',
    RESEND_API_KEY: '',
  };
  const previous = Object.fromEntries(Object.keys(settings).map((key) => [key, process.env[key]]));
  Object.assign(process.env, settings);
  const entry = sample();
  let status = 'saved';
  const trace = [];
  globalThis.fetch = async (url, options) => {
    const payload = JSON.parse(options.body);
    trace.push({ url: String(url), payload });
    return Response.json(status);
  };
  try {
    const submit = () => enquiry(new Request('https://test.example/api/enquiries', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry),
    }), { ip: '198.51.100.9' });
    assert.equal((await submit()).status, 201);
    status = 'duplicate';
    assert.equal((await submit()).status, 200);
    status = 'limited';
    assert.equal((await submit()).status, 429);
    assert.equal(trace.length, 3);
    assert.equal(trace[0].url, 'https://fixture.supabase.co/rest/v1/rpc/submit_enquiry');
    assert.equal(trace[0].payload.entry.id, entry.id);
    assert.match(trace[0].payload.client_key, /^[a-f0-9]{64}$/);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('Google Places maps attribution and uses Google’s photo redirect without exposing the API key', async () => {
  const oldFetch = globalThis.fetch;
  const oldKey = process.env.GOOGLE_PLACES_API_KEY;
  process.env.GOOGLE_PLACES_API_KEY = 'fixture-key';
  const id = 'ChIJF4NCkoiprTsRXKxux2Csuew';
  const resource = 'places/' + id + '/photos/sample_photo';
  globalThis.fetch = async (url, options) => {
    assert.equal(options.headers['X-Goog-Api-Key'], 'fixture-key');
    if (url.includes('/media?')) return Response.json({ photoUri: 'https://lh3.googleusercontent.com/example' });
    assert.match(url, /places\/ChIJF4NCkoiprTsRXKxux2Csuew\?languageCode=ta$/);
    return Response.json({
      rating: 4.9, userRatingCount: 122,
      reviews: [{ rating: 5, publishTime: '2026-01-01T00:00:00Z', text: { text: 'Fixture' },
        authorAttribution: { displayName: 'Fixture Author', photoUri: 'https://lh3.googleusercontent.com/avatar' },
        googleMapsUri: 'https://www.google.com/maps/reviews/test', flagContentUri: 'https://www.google.com/maps/report/test' }],
      photos: [{ name: resource, googleMapsUri: 'https://www.google.com/maps/photos/test',
        authorAttributions: [{ displayName: 'Fixture Photographer' }] }],
      googleMapsLinks: { writeAReviewUri: 'https://www.google.com/maps/writereview' },
    });
  };
  try {
    const response = await places(new Request('https://test.example/api/places?lang=ta'));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const result = await response.json();
    assert.equal(result.reviews[0].author.name, 'Fixture Author');
    assert.equal(result.photos[0].author[0].name, 'Fixture Photographer');
    const redirect = await photo(new Request('https://test.example' + result.photos[0].src));
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.get('location'), 'https://lh3.googleusercontent.com/example');
    assert.equal((await photo(new Request('https://test.example/api/place-photo?id=places/other/photos/photo'))).status, 400);
    assert.doesNotMatch(JSON.stringify(result), /fixture-key/);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY;
    else process.env.GOOGLE_PLACES_API_KEY = oldKey;
  }
});

test('PostgreSQL migration enforces permissions, consent, durable limiting and queue idempotency', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql as
        $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
      create schema storage; create table storage.buckets (id text primary key, name text, public bool, file_size_limit integer, allowed_mime_types text[]);
      create table storage.objects (bucket_id text); alter table storage.objects enable row level security;
    `);
    await db.exec(await readFile('supabase/migrations/001_site.sql','utf8'));
    await db.exec(await readFile('supabase/migrations/002_enquiry_property.sql','utf8'));
    const sent = sample({ property: 'residential' });
    const owner = randomUUID();
    await db.query('insert into auth.users values ($1)', [owner]);
    await db.query('insert into public.site_admins values ($1)', [owner]);
    await db.exec("insert into public.site_content values ('product','visible','{}',true),('product','private','{}',false)");
    await db.exec('set role anon');
    await assert.rejects(db.query('select * from public.enquiries'), /permission denied/);
    await assert.rejects(db.query('select public.submit_enquiry($1,$2)', [sent, 'client']), /permission denied/);
    assert.deepEqual((await db.query('select slug from public.site_content')).rows, [{ slug: 'visible' }]);
    await db.exec('reset role; set role service_role');
    const submit = async (payload) => (await db.query('select public.submit_enquiry($1,$2) as result', [validateEnquiry(payload), 'client'])).rows[0].result;
    assert.equal(await submit(sent), 'saved');
    assert.equal(await submit(sent), 'duplicate');
    for (let i = 0; i < 4; i++) assert.equal(await submit(sample()), 'saved');
    assert.equal(await submit(sample()), 'limited');
    assert.equal((await db.query('select * from public.claim_enquiry_notifications($1)', [sent.id])).rows.length, 1);
    assert.equal((await db.query('select * from public.claim_enquiry_notifications($1)', [sent.id])).rows.length, 0);
    await db.query('select public.record_visit()');
    await db.exec('reset role; set role authenticated');
    assert.equal((await db.query('select * from public.enquiries')).rows.length, 0);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [owner]);
    assert.equal((await db.query('select * from public.enquiries')).rows.length, 5);
    assert.equal((await db.query('select property from public.enquiries where id=$1', [sent.id])).rows[0].property, 'residential');
    await db.query("update public.enquiries set status='Installation In Progress' where id=$1",[sent.id]);
    await assert.rejects(db.query("update public.enquiries set name='Changed'"), /permission denied/);
    assert.equal(Number((await db.query('select views from public.daily_visits')).rows[0].views), 1);
  } finally { await db.close(); }
});
