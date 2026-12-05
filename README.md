# HK Developers - Company website

Lightweight static site: plain HTML/CSS/JS, no dependencies, no build step.

## Structure
```
portfolio/
├─ index.html              Home
├─ 404.html                Not-found page
├─ about/ services/ pricing/ experience/
│  clients/ reviews/ faq/ contact/      Pages (each is <name>/index.html → URL /<name>/)
├─ legal/                  privacy/, terms/, refund-policy/
├─ projects/               Portfolio
│  ├─ index.html           All projects (filter by category, or /projects/?type=ai)
│  └─ <project>/index.html One case-study page per project
└─ assets/
   ├─ css/style.css        Theme + components
   ├─ js/main.js           Config, header/footer, theme toggle, animations
   └─ img/logo-mark.webp   Logo (header/footer), favicon-32.png / favicon.ico / apple-touch-icon.png
```

## Customise
- **Team members:** the `TEAM` list at the top of `assets/js/main.js` (one object per person: name, role, photo, bio, skills, links). The Home and About pages update automatically.
- **Name, email, links, brand:** the `SITE` block at the top of `assets/js/main.js` (header, footer and contact details update everywhere).
- **Menus and footer links:** the `NAV`, `EXPLORE`, `PROJECTS`, `LEGAL` lists in the same file.
- **Domain:** before going live, find-and-replace `https://hkdevelopers.fancyresults.in` with your real address (used in `sitemap.xml`, `robots.txt`, canonical links and the link-preview tags of every page).
- **Link previews:** every page has Open Graph / Twitter tags; the preview image is `assets/img/og-image.png` (1200x630).
- **WhatsApp button:** uses `SITE.phone` (and opens a prefilled chat). It hides while the footer is on screen.
- **Analytics:** set `SITE.plausibleDomain` (after adding the site at plausible.io). Cookieless, honours Do Not Track, and records two events: "Contact form sent" and "WhatsApp click". Leave empty to keep analytics off.
- **Images:** project screenshots are WebP (about half the size of the old JPEGs).
- **Colours:** CSS variables at the top of `assets/css/style.css`.
- **Page text:** edit each `.html` file. Items marked “sample”, “add” or “Your Name” are placeholders.
- The brand name also appears in each page's `<title>`; find-and-replace `HK Developers` to rename fully.

## Add a project
1. Copy any folder in `projects/` (e.g. `goride`) to `projects/<new-name>/` and edit it.
2. Add a card to `projects/index.html` (set `data-cat` to `fullstack`, `ai` or `business`) and, if wanted, to `index.html`.
3. Add it to the `PROJECTS` list in `assets/js/main.js` so it appears in the footer.

## Run locally
`python -m http.server` (or `npx serve .`) in this folder, then open http://localhost:8000.

## Deploy
Drag the folder into Netlify, Vercel or Cloudflare Pages, or push to GitHub and enable Pages.

## Notes
- Contact form opens the visitor's email app (no backend needed). Swap in Formspree/Netlify Forms if you want server-side submissions.
- Legal pages are general templates, not legal advice. Have them reviewed before relying on them.
- Pricing, reviews and experience dates are placeholders to replace with your real details.

## Security

- **Headers (Vercel):** `vercel.json` sends a strict Content-Security-Policy (scripts only from this site and plausible.io, no inline scripts, no framing), HSTS, `nosniff`, `X-Frame-Options: DENY`, a strict Referrer-Policy, a locked-down Permissions-Policy and COOP. If you add a new third-party script or service, add its address to the matching CSP directive in `vercel.json`, or the browser will block it.
- **Old address:** `vercel.json` also redirects `kodeva-topaz.vercel.app` to `https://hkdevelopers.fancyresults.in` (308).
- **Code:** no inline scripts or event handlers, no `eval`, every `innerHTML` is fed only by fixed site config (`SITE`, `TEAM`), the one URL parameter is escaped, and all external links use `rel="noopener"`.
- **Secrets:** none in the code or git history. The Web3Forms access key is public by design: in the Web3Forms dashboard, restrict it to this domain so nobody else can use it.
- **Reporting:** `/.well-known/security.txt` says where to send a security report.
- **Static site:** no server, no database and no npm dependencies on the live site, so there is nothing to patch.

## Error monitoring (Nursing)

Browser errors on the live site are reported to the Nursing monitoring service:
- **Browser:** a small reporter at the end of `assets/js/main.js` listens for script errors, unhandled promise rejections, files of ours that fail to load and blocked-by-policy events. It runs only on the live site, sends at most 3 different reports per page view, and ignores browser extensions and other sites' scripts.
- **Function:** `api/log.js` (Vercel) receives the report at `/api/log` and forwards it to Nursing with the ingest token. It accepts only our own pages, caps sizes, drops duplicates and floods, fixes the level to `error` and forwards only `message`, `stack` and `url`.
- **Setup:** in Vercel (Settings, Environment Variables, Production) add `NURSING_URL` (for example `https://nursing-40fa.onrender.com`), `NURSING_SITE_ID` and `NURSING_TOKEN` (the ingest token from the site's card in Nursing), then redeploy. Never put the token in the page code. Without these variables the function does nothing.
- **Domain:** the allowed host is set in `ALLOWED_HOSTS` at the top of `api/log.js`. Change it if the domain changes.
- **Keep auto-merge off** for this site. Log text comes from visitors' browsers, so treat any fix Nursing proposes as a pull request to review.
