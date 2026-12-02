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

### Admin password setup (required before use)
The admin workspace uses one administrator password. Password verification and session signing happen in Pages Functions; the password is never stored in browser JavaScript or committed to GitHub. Admin API routes require a signed, HTTP-only, secure, SameSite=Strict session cookie. Sessions expire after eight hours. The public website and enquiry form remain public.

1. In Cloudflare Dashboard, open **Workers & Pages → Shadow Web → Settings → Variables and Secrets**.
2. Under the **Production** environment, add an encrypted secret named `ADMIN_PASSWORD`. Choose a long, unique password or passphrase that you do not use anywhere else.
3. Add a second encrypted secret named `ADMIN_SESSION_SECRET`. Use a cryptographically random value of at least 32 bytes. Keep it private; you do not need to remember it.
4. If you test Preview deployments, add both secrets to the **Preview** environment too.
5. Deploy the latest commit. Visit `/admin/login.html`, enter the password, and confirm that the dashboard loads.
6. Test in a private browser window: the public homepage should remain public, but the admin API must return 401 until a valid password session exists.

Never put either secret in source code, HTML, JavaScript, GitHub, or a public message. If the password is exposed, replace the `ADMIN_PASSWORD` secret in Cloudflare and redeploy. Cloudflare documents encrypted Pages Function secrets under Settings → Variables and Secrets.

### Cloudflare setup
1. Create a Cloudflare D1 database, e.g. `shadow-web-db`.
2. Apply `migrations/0001_inquiries.sql`.
3. In Cloudflare Pages → Shadow Web project → Settings → Functions → D1 database bindings, bind the database as **DB**.
4. Deploy. Until the D1 binding is active, the form returns an explicit error and never pretends the enquiry was received.
5. The admin panel uses the password-based server-side authentication described above.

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
