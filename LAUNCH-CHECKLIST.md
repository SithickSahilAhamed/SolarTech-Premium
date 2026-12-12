# Launch checklist

## Google Maps and photo assets

The official listing showed 278 photos in its public gallery at review time, including the business-uploaded shop exterior with signage, backup equipment, a wall-mounted inverter and rooftop work. Customer review photos were visible in the Reviews tab. The public gallery did not display a dedicated owner filter in this session, so the storefront upload was checked in its photo credit panel. The Google Share embed displays the map pin and rating. The supplied photo URL opens the listing gallery. The website's direct storefront link opens the verified business upload in Google Maps.

| Folder | Required originals and verification |
| --- | --- |
| `assets/images/hero/` | Wide, approved photo of a completed residential rooftop array. Verify the work belongs to the business. The owner-review build uses the supplied 1600 × 900 rooftop photo. |
| `assets/images/business/` | Clear storefront and interior photographs. The storefront original is linked on Google Maps. Confirm permission for a separately hosted copy. |
| `assets/images/products/` | Current panels, inverters, batteries, water heaters, UPS units, controllers and accessories. Match each photo and specification to an owner-confirmed model. |
| `assets/images/services/` | Photos of owner-confirmed services. Verify which equipment or work each image shows. |
| `assets/images/projects/` | Owner-approved completed projects with publishable general locality, verified capacity where applicable, requirements and solution. Remove identifying paperwork, faces and residential addresses unless cleared for web publication. |
| `assets/images/reviews/` | Original customer photos with rights-holder permission, reviewer attribution and the review permalink. Authorized API review and photo content stays in its live Google integration. |
| `assets/images/branding/` | Official logo file and approved branding. The preview has a temporary sun, panel and energy mark. |

## Supplied media used in the redesign

The owner-review build uses the local media below. Obtain publication permission and record the photographer and required credit for each item before hosting a public copy. Source filenames alone do not establish ownership or Google attribution. Clear identifiable people for publication or replace those images with approved alternatives.

| Use | Supplied originals |
| --- | --- |
| Homepage hero | `heroo page.jpg` |
| Gallery and solar services | `photo_142.jpg`, `photo_047.jpg`, `photo_090.jpg`, `photo_030.jpg`, `photo_133.jpg` |
| Storefront and shop interior | `photo_080.jpg`, `photo_161.jpg` |
| Equipment and products | `photo_099.jpg`, `photo_123.jpg`, `photo_171.jpg`, `photo_073.jpg`, `photo_170.jpg` |
| Embedded installation clips | `Google Maps (6).mp4`, `Google Maps (7).mp4` |

The gallery labels describe visible equipment. Add individual case studies when the owner confirms project ownership, general locality, capacity and publishable facts. Obtain the two design references for direct visual comparison.

## Owner sign-off and account-dependent checks

- [ ] Confirm the NAP details, catalogue, proposed service categories, availability and any service areas. Approve the company copy, Tamil wording and calculator assumptions.
- [ ] Confirm the WhatsApp Business number. Add it in the dashboard and test the floating, catalogue, service and calculator links from a phone.
- [ ] Enable Places API (New) on Netlify. Open the live About gallery and reviews, verify photo and review source links and attributions, and respect rights-holder permissions for locally managed copies.
- [ ] Add approved photos, confirmed model details, official logo and completed project facts in the admin dashboard.
- [ ] Apply both migrations to a new Supabase project, or the second migration to a project already using the base schema. Create the owner account, test permitted and denied logins, and send a consented test enquiry to confirm dashboard delivery and email.
- [ ] Verify custom domain, HTTPS, production sitemap, SEO metadata and the deployed Netlify rate limits.
- [ ] Review the privacy and terms copy, decide the enquiry retention period and verify the owner's process for access and deletion requests.
- [ ] Run Lighthouse against the completed site with approved media and external integrations enabled.

## Implemented and verified locally

- English and Tamil public UI, contact links, Maps embed, catalogue, service details, project routes, calculator, subsidy guide, dated Google rating, review and photo source links.
- Responsive gallery and full-screen preview with keyboard, touch and zoom controls. The automated browser suite uses photo and project fixtures.
- Netlify Functions, authenticated dashboard, published content and settings, enquiry validation, database-backed rate limiting and mail queue, SEO metadata and deployment configuration.
- See [the redesign testing report](TESTING.md) for the current build and browser checks.
- Live Supabase login, email sending and API-billed original photos and reviews require the connected provider accounts.
