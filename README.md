# Shadow Web

The commercial digital-services division of **Shadow**.

## Services
Website development, business profile management, online monetization support, poster and visual design, content advising, and practical digital solutions.

## Project structure
- `index.html` — public website, dedicated service posters, portfolio and client-only Business Hub
- `styles.css` — responsive visual system and animations
- `app.js` — navigation, reveal effects, server-side project enquiry submission and PWA install prompt
- `site-config.js` — public contact details and confirmed Shadow Strategy website URL
- `manifest.webmanifest`, `service-worker.js`, `icon.svg`, `icons/` — installable PWA shell
- `functions/api/inquiries.js` — Cloudflare Pages server-side enquiry intake
- `migrations/0001_inquiries.sql` — D1 schema for the upcoming admin panel

## Business Hub policy
The Shadow Business Hub is a **client showcase, not a public directory**. It may contain only businesses whose website or digital service Shadow Web has actually delivered, and only after owner approval. Shadow-owned products (Bombo Yaffe and Shadow Strategy) belong in Selected Work & Products, not the client Business Hub.

At this release, Zebra Metal Workshop & Hardware is the only client business shown in the Hub. Add future clients after delivery and owner approval. Do not publish private contact details, testimonials, photos or logos without permission.

## Portfolio visuals
Each service has its own editorial poster. Project cards use subject-specific visuals: metal fabrication for Zebra, community imagery for Bombo Yaffe, and a market chart for Shadow Strategy. Replace stock visuals with approved project photographs/screenshots as they become available.

## Shadow Strategy website link
Set `shadowStrategyUrl` in `site-config.js` to the real public HTTPS frontend URL once confirmed. The site intentionally does not link to GitHub or guess a Pages domain.

## Project enquiries and admin panel
The public form sends JSON to `POST /api/inquiries`. The Pages Function validates the submission and inserts it into D1. The private admin workspace is available at `/admin/` and provides enquiry search, status filters, client contact links, private notes and status updates.

### Admin security setup (required before use)
The admin routes fail closed unless Cloudflare Access is configured and its JWT is verified server-side. The middleware checks the JWT signature against Cloudflare's published signing keys, validates issuer, audience and expiry, and allows only `shadowgang811@gmail.com`. Do not remove this check or rely on a hidden URL.

1. In Cloudflare Zero Trust, create an Access application for the Shadow Web production hostname and the `/admin*` path. Add an Allow policy with the single email `shadowgang811@gmail.com`.
2. Create a second Access application for the same hostname and `/api/admin*` path, with the same single-email Allow policy. The admin page and its data API must both be protected.
3. In the Access application settings, note the application's **AUD tag**.
4. In the Shadow Web Pages project, add these environment variables for Production (and Preview if you intend to test there): `CF_ACCESS_TEAM_DOMAIN` = your team domain, e.g. `your-team.cloudflareaccess.com` (hostname only); `CF_ACCESS_AUD` = the Access application's AUD tag for the protected admin/API application. If the two applications have different AUD tags, configure one shared application covering both paths if supported by your Access setup, or update the middleware to validate both expected audiences before enabling the panel.
5. Ensure the D1 database is bound as `DB` and apply `migrations/0001_inquiries.sql`.
6. Deploy the Pages project, then test in a private/incognito browser: the public website and enquiry form remain public; `/admin/` prompts for Access login; only `shadowgang811@gmail.com` is admitted; other emails are denied; enquiries can be loaded and updated.

If a custom domain or another production hostname is added later, create matching Access protection for both `/admin*` and `/api/admin*` on that hostname too. The server-side JWT check still denies admin/API requests on unconfigured preview hostnames.

### Cloudflare setup
1. Create a Cloudflare D1 database, e.g. `shadow-web-db`.
2. Apply `migrations/0001_inquiries.sql`.
3. In Cloudflare Pages → Shadow Web project → Settings → Functions → D1 database bindings, bind the database as **DB**.
4. Deploy. Until the D1 binding is active, the form returns an explicit error and never pretends the enquiry was received.
5. Build the admin panel next with authentication and server-side authorization. A hidden URL is not access control.

## PWA / Add to Home Screen
Serve over HTTPS. Android Chrome supports Install/Add to Home Screen; iPhone Safari uses Share → Add to Home Screen. The in-page install button appears when the browser provides `beforeinstallprompt`. The service worker caches the app shell for repeat visits.

## Cloudflare Pages deployment
- Framework preset: None
- Build command: empty
- Build output directory: repository root
- HTTPS enabled

## Launch checklist
- [ ] Create D1 and apply the migration.
- [ ] Bind D1 as `DB` in Pages Functions.
- [ ] Confirm Shadow Strategy frontend URL and set `shadowStrategyUrl`.
- [ ] Add official business contact details to `site-config.js`.
- [ ] Replace stock visuals with approved project photographs/screenshots.
- [ ] Test enquiry submission and confirm rows appear in D1.
- [ ] Test mobile layout, PWA installation and offline reload.
