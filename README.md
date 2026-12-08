# Priyanka Kumari – Portfolio website

A fast, fully static website (plain HTML, CSS and JavaScript). No build step, no frameworks, no database.
Upload the contents of this folder to any web host and it works.

## Pages
| File | Page |
|---|---|
| `index.html` | Home (hero, selected work, more work, experience, toolkit, approach) |
| `about.html` | About, experience, capabilities, education & certifications |
| `work.html` | All projects (archive) |
| `contact.html` | Contact form |
| `case-freshtime-planner.html`, `case-freshtime-go.html`, `case-portal.html`, `case-freshtime-mobile.html`, `case-reports.html`, `case-freshtime-store.html`, `case-area51.html` | The seven Freshtime case studies |
| `privacy.html` | Privacy & analytics page (with opt-in/opt-out buttons) |
| `404.html` | Not-found page |

Fonts (Instrument Serif, DM Sans, DM Mono – SIL Open Font License) are bundled in `assets/fonts`. Analytics is opt-in; the contact page sends form data to EmailJS only when a visitor submits the form.

## 1. Turn on visitor and click tracking (10 minutes)
Open `assets/js/analytics.js` and paste your IDs into the `CONFIG` block at the top.

**a) Visitor counts – Google Analytics 4 (free)**
1. Go to https://analytics.google.com → Admin → Create → Property. Add a **Web data stream** with your website address.
2. Copy the **Measurement ID** (looks like `G-ABC123XYZ9`) into `ga4Id`.
3. See your numbers under **Reports → Realtime** (live visitors), **Acquisition** (where people come from), **Demographics → Country/City**, and **Engagement → Pages and screens**.

**b) Where people click – Microsoft Clarity (free)**
1. Go to https://clarity.microsoft.com → New project → add your site address.
2. Copy the **Project ID** (in the setup URL / Settings → Overview) into `clarityId`.
3. Under **Heatmaps** you get click maps and scroll maps for every page; **Recordings** replays real sessions. Data appears within about an hour.

**c) Click events inside Google Analytics** – these are sent automatically, no setup:

| Event | When it fires | Useful details |
|---|---|---|
| `area_click` | **every click anywhere on the site**, including text, images and empty space | `section`, `zone`, `element`, `label`, `interactive` (yes/no), `x_pct`, `y_pct`, `device` |
| `page_view` | every page | (GA built-in) |
| `project_click` | a project card, row or hero tile | `project`, `section` |
| `cta_click` | any button (View selected work, Let's talk, Start a project…) | `cta_text`, `section`, `destination` |
| `nav_click` | navigation links and logo | `link_text` |
| `outbound_click` | LinkedIn, Portfolio and other external links | `destination`, `url` |
| `email_click` | the email address | `section` |
| `file_download` | résumé PDF | `file`, `section` |
| `menu_open`, `back_to_top` | mobile menu, back-to-top | |
| `scroll_depth` | 25 / 50 / 75 / 90 % of a page | `percent` |
| `section_view` | a section scrolls into view (hero, selected-work, experience, toolkit…) | `section` |
| `form_start`, `form_error`, `form_submit` | contact form | `method` |
| `tool_click`, `tool_filter` | a Toolkit tile, or a Toolkit filter chip | `label`, `section`, `zone` |
| `gallery_click` | a tile in "Beyond the screen" | `label` |
| `career_scrub` | someone uses the career timeline in the hero | `year` |
| `accent_change`, `calm_mode` | someone uses the colour picker or the Calm-mode switch in the hero | `color`, `on` |

### Seeing which areas get clicked
`area_click` is the "tell me everything" event. It fires for every click or tap, and tells you:
- `section` – the part of the page (hero, selected-work, toolkit, footer, nav…)
- `zone` – a finer area inside it (hero-copy, hero-board, hero-career, work-cards, toolkit-filters, toolkit-tiles, gallery, footer…)
- `element` and `label` – what exactly was clicked (for example `button.tool` / "Figma", or `h1.hero-title`)
- `interactive` – **no** means the person clicked something that isn't a link or button (a heading, a stat, an image). A lot of "no" clicks on one thing usually means people expect it to be clickable.
- `x_pct` / `y_pct` – roughly where on the page (0–100, in steps of 5), and `device` (mobile / tablet / desktop).

To use these in Google Analytics 4: Admin → Custom definitions → Create custom dimension (scope **Event**) for `section`, `zone`, `element`, `label`, `interactive`, `device`, `x_pct`, `y_pct`, plus `project`, `cta_text`, `destination`, `percent` if you want those too. After about a day, go to Explore → Free form, add **Event name** and the custom dimensions as rows, **Event count** as the value, and filter Event name = `area_click`. Sort by Event count to see the most-clicked areas; filter `interactive` = no to find clicks on non-clickable things.
For a *picture* of the same thing, Microsoft Clarity's **Heatmaps → Click maps** shows the clicks drawn on each page, per device.

To break the other events down in GA4 reports, register the same custom dimensions (scope **Event**). Then use **Reports → Engagement → Events** (or build an Exploration) to see, for example, which project gets the most clicks.
To mark the contact form as a goal, mark `form_submit` as a **Key event** (Admin → Events).

**d) Cookieless alternative** – instead of (or alongside) GA4, set `plausibleDomain: 'yourdomain.com'` (https://plausible.io) or `umamiSrc` + `umamiId` (Umami). These use no cookies, so no banner is needed for them.

**How consent works** – GA4 and Clarity use cookies, so a small banner asks visitors to allow analytics. Clarity only loads after "Allow". GA4 loads in Google's Consent Mode with storage denied until "Allow". Visitors whose browser sends Do Not Track / Global Privacy Control are never tracked. Visitors can change their choice at `privacy.html`. If you leave all IDs empty, nothing is tracked and no banner appears.

**Test it** – open any page with `?debug_analytics=1` (e.g. `index.html?debug_analytics=1`). A small black panel appears at the bottom right of every page and lists the last events as you click (add `?debug_analytics=0` to turn it off); the full details are also printed in the browser console. In GA4 use Admin → DebugView or Reports → Realtime.
If you use tools other than GA4 + Clarity, edit the "What is measured / Who processes it" text in `privacy.html` to match.

## 2. Other things to set before you go live
1. **Contact form** – the EmailJS Service ID, Template ID and Public Key are configured at the top of `assets/js/main.js`. The EmailJS template should send to `priyanka11.work@gmail.com`, include `{{message}}` in its body (it contains the sender's name, email, budget and message), and use `{{reply_to}}` as the Reply-To address. Update those values if you change the EmailJS account or template.
2. **Your domain** – replace `https://example.com` in `sitemap.xml` and `robots.txt` with your real domain.
3. **Portrait** – on `about.html`, replace the contents of `<figure class="portrait">…</figure>` with `<img src="assets/portrait.jpg" alt="Priyanka Kumari">` (add your photo at `assets/portrait.jpg`, roughly 1120 × 1360 px).
4. **Résumé** – `assets/Priyanka-Kumari-Resume.pdf` is your uploaded PDF and is linked from the About page and footer. It contains your phone number; swap in a version without it if you prefer.

## 3. Deploy (pick one)
**Netlify (drag and drop)** – go to https://app.netlify.com/drop and drag this folder in. Add your custom domain in Site settings.

**GitHub Pages** – push the folder contents to a repo, then Settings → Pages → deploy from the main branch (root).

**Vercel / Cloudflare Pages** – import the repo, framework "Other", no build command, output directory `/`.

**Your own server (cPanel / Apache)** – upload everything to `public_html/` (the included `.htaccess` adds the 404 page, compression and caching).

**Your own server (Nginx)**
```nginx
server {
  listen 80;
  server_name yourdomain.com www.yourdomain.com;
  root /var/www/portfolio-site;
  index index.html;
  error_page 404 /404.html;
  location / { try_files $uri $uri/ =404; }
  location ~* \.(css|js|woff2|svg|pdf)$ { expires 30d; add_header Cache-Control "public"; }
  gzip on; gzip_types text/css application/javascript image/svg+xml;
}
```
Then add HTTPS with `sudo certbot --nginx -d yourdomain.com`.

## 4. Editing content
**Case studies** – the seven case-study pages are generated from the same layout. Open any `case-*.html` and edit the text (overview, challenge, three process steps, "What I delivered"). The "Across the Freshtime suite" numbers (+22% adoption, +10% task completion, −30% handoff time) come from your résumé and apply to the whole suite, so they are the same on every page; add project-specific numbers when you have them. The Freshtime Store card says it is "only for enterprise customers", and Area51 is described as internal, per your brief.

**Home page structure** – the hero is a "design board": a type specimen, a colour picker that recolours the whole site (the choice is remembered), a component card with a working **Calm mode** switch (stops the ticker and decorative motion), a sticky note and a cursor labelled with your name. The four featured projects are Freshtime Planner, Go, Portal and Mobile; the other three case studies (Reports, Store, Area51) are listed under "More work". To change which four are featured, edit the lists `(0, 2)` and `(1, 3)` in `build.py` (`colL` / `colR`), or move the `<a class="card">` blocks in `index.html`.
The career timeline text is in `assets/js/main.js` (the `DATA` object near the bottom); edit the years and wording there.

**Your own photos and designs (Home page)** – two places are ready for non-project images. Drop files into `assets/gallery/` with these exact names (jpg, png or webp) and re-run the generator, or edit `index.html` and replace each placeholder `<figure class="slot …">` with `<figure class="slot g1 has-img"><img src="assets/gallery/photo-1.jpg" alt="…" loading="lazy"><figcaption>Photo</figcaption></figure>`:

| File | Where it appears | Suggested shape |
|---|---|---|
| `portrait.jpg` | "A bit about me" strip (also used on the About page) | portrait, 4:5, about 1200 × 1500 px |
| `photo-1.jpg` | Beyond the screen – large tile | portrait, about 1200 × 1500 px |
| `photo-2.jpg` | Illustration tile | square-ish, about 1000 × 800 px |
| `photo-3.jpg` | Sketchbook tile | tall, about 800 × 1200 px |
| `photo-4.jpg` | Dribbble shot tile | about 1000 × 1000 px |
| `photo-5.jpg` | Wide strip tile | landscape, about 1200 × 700 px |
| `photo-6.jpg` | Brand work tile | about 800 × 700 px |

Keep each image under about 300 KB (export as WebP or compressed JPG) so the page stays fast. The tile captions ("Photo", "Illustration"…) are in `build.py` / `index.html`; rename them to anything you like.

Everything is plain HTML – open any `.html` file and edit the text. Styles live in `assets/css/styles.css` (colours and sizes are variables at the top, in `:root`).
Project covers and hero tiles are inline SVG illustrations. To use real screenshots instead, replace the `<svg>` inside a `.cover` (or `.banner`) with `<img src="assets/your-image.jpg" alt="…" loading="lazy">`.

## What works
- Sticky navigation, full-screen mobile menu (hamburger), keyboard focus, Esc to close
- Every card, row, button and link, including "Next project" and "Back to top"
- Contact form with validation, spam honeypot, success state, and `?topic=` pre-fill from the "More work" rows
- Intro animation (once per browser session; click to skip), scrolling ticker, count-up stats, hover animations
- Visitor, click, scroll and form tracking with a consent banner and privacy page
- Responsive from 320px to wide desktop; respects "reduce motion" settings
