# Local redesign testing

The production build prerenders 24 public routes. The owner dashboard and individual project records load on demand. Local review uses the production preview server and its Netlify Function handlers.

## Automated checks

- Six backend tests cover calculator limits and savings, input validation, enquiry errors and rate limiting, Google photo and review attribution, PostgreSQL row-level security, property storage, and notification queue idempotency.
- Twelve Playwright checks cover desktop and mobile navigation, English and Tamil, service selection and links, installation video playback, the live calculator and reset, enquiry responses, gallery filters and zoom, touch and keyboard navigation, Maps links, owner access and export, and photo depth with a mouse, touch, and reduced motion.
- Enquiry success and admin sign-in use test fixtures. The real local server returns an error for enquiries without Supabase configuration.

## Visual review

Desktop, tablet and mobile views and the key desktop sections are in `__screenshots__/redesign/`. English layouts were checked at 1920, 1440, 1280, 768, 390 and 320 pixels. Tamil mobile layouts were checked at 390 and 320 pixels. The design follows the written layout directions using the supplied photos and video. The two visual reference screenshots were unavailable, so direct visual comparison remains open.

The homepage hero uses the supplied 1600 × 900 rooftop photo in WebP format. The launch checklist records the media filenames and the remaining publication and attribution checks.

## Lighthouse

An initial mobile audit on the local preview returned 64 for performance, 100 for accessibility, 96 for best practices and 61 for SEO. Lighthouse flagged an incomplete load and a slow test CPU. The preview disables indexing and the local Places endpoint reports unavailable without credentials. The 95+ target has not been verified for the deployed site.

## Live verification

The public production URL, Google Places data, WhatsApp, live database access and owner notification need the business accounts and confirmed configuration. The dated Google rating and links to the Maps listing are available locally. Review Tamil copy before public release.
