# Launch checklist

## Google Maps and photo assets

The official listing showed 278 photos in its public gallery at review time, including the business-uploaded shop exterior with signage, backup equipment, a wall-mounted inverter and rooftop work. Customer review photos were visible in the Reviews tab. The public gallery did not display a dedicated owner filter in this session, so the storefront upload was checked in its photo credit panel. The Google Share embed displays the map pin and rating. The supplied photo URL opens the listing gallery. The website's direct storefront link opens the verified business upload in Google Maps.

| Folder | Required originals and verification |
| --- | --- |
| `assets/images/hero/` | Wide, approved photo of a completed residential rooftop array. Verify the work belongs to the business. The preview uses a labeled technical illustration. |
| `assets/images/business/` | Clear storefront and interior photographs. The storefront original is linked on Google Maps. Confirm permission for a separately hosted copy. |
| `assets/images/products/` | Current panels, inverters, batteries, water heaters, UPS units, controllers and accessories. Match each photo and specification to an owner-confirmed model. |
| `assets/images/services/` | Photos of owner-confirmed services. Verify which equipment or work each image shows. |
| `assets/images/projects/` | Owner-approved completed projects with publishable general locality, verified capacity where applicable, requirements and solution. Remove identifying paperwork, faces and residential addresses unless cleared for web publication. |
| `assets/images/reviews/` | Original customer photos with rights-holder permission, reviewer attribution and the review permalink. Authorized API review and photo content stays in its live Google integration. |
| `assets/images/branding/` | Official logo file and approved branding. The preview has a temporary sun, panel and energy mark. |

## Owner sign-off and account-dependent checks

- [ ] Confirm the NAP details, catalogue, proposed service categories, availability and any service areas. Approve the company copy, Tamil wording and calculator assumptions.
- [ ] Confirm the WhatsApp Business number. Add it in the dashboard and test the floating, catalogue, service and calculator links from a phone.
- [ ] Enable Places API (New) on Netlify. Open the live About gallery and reviews, verify photo and review source links and attributions, and respect rights-holder permissions for locally managed copies.
- [ ] Add approved photos, confirmed model details, official logo and completed project facts in the admin dashboard.
- [ ] Apply the migration to the live Supabase project. Create the owner account, test permitted and denied logins, and send a consented test enquiry to confirm dashboard delivery and email.
- [ ] Verify custom domain, HTTPS, production sitemap, SEO metadata and the deployed Netlify rate limits.
- [ ] Review the privacy and terms copy, decide the enquiry retention period and verify the owner's process for access and deletion requests.
- [ ] Run Lighthouse against the completed site with approved media and external integrations enabled.

## Implemented and verified locally

- English and Tamil public UI, contact links, Maps embed, catalogue, service details, project routes, calculator, subsidy guide, dated Google rating, review and photo source links.
- Responsive gallery and full-screen preview with keyboard, touch and zoom controls. The automated browser suite uses photo and project fixtures.
- Netlify Functions, authenticated dashboard, published content and settings, enquiry validation, database-backed rate limiting and mail queue, SEO metadata and deployment configuration.
- Eight desktop and mobile browser tests and six backend tests passed. Production smoke checks verified 23 prerendered pages, canonical URLs, structured data and the sitemap. The dependency audit found no reported vulnerabilities.
- The local Lighthouse run reported 96 for performance and 100 for accessibility with a load-time warning. Retest after connecting the live integrations and adding the final photography.
- Live Supabase login, email sending and API-billed original photos and reviews require the connected provider accounts.
