# Shadow Web

The commercial digital-services division of **Shadow**.

Shadow Web helps businesses with:
- Website design and development
- Business profile management
- Online monetization guidance and implementation
- Promotional posters and visual design
- Content advising and digital strategy
- Other practical digital solutions

## Project structure

- `index.html` — complete landing page and sections
- `styles.css` — responsive design system, layouts and animations
- `app.js` — navigation, enquiry flow, reveal animations and PWA install prompt
- `site-config.js` — public business contact settings
- `manifest.webmanifest` — installable web app metadata
- `service-worker.js` — app-shell caching and offline fallback
- `icon.svg`, `icons/` — brand and PWA icons

## Configure business contact details

Edit `site-config.js` before publishing:

```js
window.SHADOW_WEB_CONFIG = {
  whatsappNumber: "2567XXXXXXXX",
  contactEmail: "your-real-business-email@example.com",
  phoneNumber: "+256..."
};
```

Use the real business WhatsApp number in international format without plus signs, spaces or dashes. Do not put passwords, private tokens or API keys in this file.

The project enquiry form currently prepares a WhatsApp message. Until a real number is configured, it copies the enquiry text and explains that direct sending is not yet configured. A static website cannot securely store or deliver submissions to a private inbox without a configured backend or form provider.

## Business Hub policy

The Shadow Business Hub is **not an open business directory**. It lists only businesses that Shadow has actually supported through website development or digital services, and only after the business owner has approved publication.

Keep these records distinct as the platform grows:
- Client businesses
- Shadow-built projects and Shadow-owned products
- Approved public Business Hub listings

Do not publish client logos, photos, testimonials or contact details without permission.

## Portfolio accuracy

The portfolio distinguishes:
- Client work (for example, Zebra Metal Workshop & Hardware)
- Shadow-owned products (for example, Bombo Yaffe and Shadow Strategy)

Shadow Strategy is presented as a DEMO-stage analysis software project, not as a proven profitable trading service.

## PWA / Add to Home Screen

The site includes a web app manifest, icons and a service worker. It must be served over HTTPS (Cloudflare Pages provides HTTPS on its Pages domain) or localhost.

On supported browsers:
- Android Chrome: open the site menu and choose **Install app** or **Add to Home screen**.
- iPhone Safari: tap **Share**, then **Add to Home Screen**.
- Desktop Chrome/Edge: use the install icon in the address bar or the site menu.

The in-page install button appears when the browser fires `beforeinstallprompt`. iOS uses its Share menu rather than that event.

## Deploy on Cloudflare Pages

1. Connect this GitHub repository to Cloudflare Pages.
2. Framework preset: **None**.
3. Build command: leave empty.
4. Build output directory: `/` (repository root).
5. Deploy.
6. Test the HTTPS site on a phone and install it from the browser.

## Pre-launch checklist

- [ ] Add and verify the official WhatsApp number in `site-config.js`.
- [ ] Add a real business email and phone number when available.
- [ ] Confirm permission to display client project details and images.
- [ ] Replace illustrative artwork with approved client photographs/screenshots.
- [ ] Test every navigation and external link.
- [ ] Test the enquiry form on Android and desktop.
- [ ] Test Add to Home Screen on Android and iPhone.
- [ ] Check page speed, accessibility and mobile layout.
- [ ] Add a privacy notice before collecting or storing enquiries server-side.

## Important

This first release is a static, installable agency website. It does not yet include user accounts, a server-side CRM, payment processing, or a backend database for applications and Business Hub management. Those should be added as separate, tested phases rather than simulated in the browser.
