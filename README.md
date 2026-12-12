# HI TECH SOLAR ENERGY SOLUTION

Angular and TypeScript business website for the Vaniyambadi shop. Angular prerenders the public pages. Netlify Functions provide the enquiry, Google Places and analytics endpoints. Supabase provides PostgreSQL, authentication and approved-photo storage.

## Local preview

Use Node.js 22.12 or newer within the 22 release line.

```sh
npm ci
npm start
```

Open http://localhost:4200. The local site uses the supplied media, the dated Google rating and public Maps links. To preview the production build with its API routes, run `npm run build` followed by `node tests/preview.mjs` and open http://127.0.0.1:4173. Set `SOLAR_PREVIEW_PORT` to choose a different port. Enquiries require Supabase credentials. The preview shows an error and the shop phone number when submission is unavailable.

```sh
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

The production build writes deployable files to `dist/hitech-solar/browser`. The browser suite serves the built output with the production content security policy and uses fixtures for unavailable provider accounts. The PostgreSQL tests apply the migration to a local PGlite database with representative Supabase roles. No customer data is used.

## Connect Supabase

1. Create a Supabase project. Apply the [base schema](supabase/migrations/001_site.sql) and [enquiry property migration](supabase/migrations/002_enquiry_property.sql) in order. An existing installation with the base schema only needs the second migration.
2. Disable open user sign-ups in Supabase Auth. Create and confirm the owner's user in the Auth dashboard, then insert that user's UUID in `public.site_admins`.
   ```sql
   insert into public.site_admins (user_id) values ('00000000-0000-0000-0000-000000000000');
   ```
   Replace the example UUID with the owner's actual Auth user ID. Use the owner account to sign in at `/admin`. The dashboard session is held in memory, so reloads require signing in again.
3. The published catalogue is public. Enquiries and analytics are restricted by row-level security to the owner. Photos uploaded through the dashboard go into a public bucket, so only upload images approved for public display.
4. To enable email notifications, configure Resend with a verified sending address. Messages contain a dashboard reference and leave customer details in Supabase. The bundled scheduled function retries pending notifications on the published deployment.

[Supabase RLS documentation](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Netlify scheduled functions documentation](https://docs.netlify.com/build/functions/scheduled-functions/)

## Enable original Google Maps photos and reviews

The business listing and the Place ID `ChIJF4NCkoiprTsRXKxux2Csuew` were checked in a browser. The shop phone, address, Saturday opening and Sunday closure matched the listing. The Google rating shown in the preview was 4.9 from 122 reviews on 12 December 2026.

1. In a Google Cloud project with billing, enable **Places API (New)**. Restrict the server-side key to that API, set quotas appropriate for the site, and put the key in Netlify as `GOOGLE_PLACES_API_KEY`.
2. Open **About Us** and **Reviews** on a Netlify preview. The gallery requests the photo media from Google and includes the author credit and source link in the photo viewer. The review cards show reviewer attribution, rating, text, date, source and reporting link where returned. The public listing links are available before the key is configured.
3. Places API returns a selection of listing photos and reviews. It does not provide a rights decision, an owner-only album, all listing photos, or an association between individual review text and customer images. For an authorized shared review photo, use the owner-approved asset manifest and the source review link.
4. To publish approved originals on the homepage, in the catalogue, or as a portfolio project, use the admin dashboard. For checked-in assets, run `npm run photo:prepare -- hero "path/to/approved-original.jpg"`. The script rotates, resizes, removes metadata, deduplicates matching optimized files within the folder, and writes WebP. Register the file and description in `src/app/approved-assets.ts` or the appropriate catalogue record. Photos obtained through Places belong in the live integration.

[Google Maps listing](https://www.google.com/maps/search/?api=1&query=HI+TECH+SOLAR+ENERGY+SOLUTION&query_place_id=ChIJF4NCkoiprTsRXKxux2Csuew) · [Google Places photos](https://developers.google.com/maps/documentation/places/web-service/place-photos) · [Google attribution and storage policy](https://developers.google.com/maps/documentation/places/web-service/policies)

## Deploy on Netlify

1. Complete the media permission checks in the launch checklist. Push the approved version to a GitHub repository and import it into Netlify. The repository contains `netlify.toml`. The build command is `npm run build`, the publish directory is `dist/hitech-solar/browser`, and functions live at `netlify/functions`.
2. Copy the names in [.env.example](.env.example) into the site's environment variable settings. Give `SITE_URL` the Builds scope. Give the backend credentials and notification settings the Functions scope. Use the Supabase publishable key for `SUPABASE_PUBLISHABLE_KEY` and a service-role credential for `SUPABASE_SERVICE_ROLE_KEY`. Generate a random `ENQUIRY_RATE_SECRET`.
3. Deploy a preview, then complete the checks in [launch checklist](LAUNCH-CHECKLIST.md). Leave `SITE_URL` blank on an owner-review preview. Preview contexts omit indexable canonical URLs and block crawlers.
4. In Domain Management, add the verified custom domain as the primary domain. Follow the DNS records Netlify supplies, finish HTTPS verification, then set the production `SITE_URL` to the final HTTPS origin and rebuild.
5. Verify the domain in Google Search Console using its DNS TXT challenge. Submit `/sitemap.xml` and inspect the homepage, services, contact and calculator URLs.

[Netlify Angular guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/angular/) · [Netlify domain guide](https://docs.netlify.com/manage/domains/add-a-domain/add-a-domain/) · [Search Console verification](https://support.google.com/webmasters/answer/9008080)
