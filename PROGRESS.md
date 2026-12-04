# Proline website — working file

**Read this first in every new session.** It says what is done, what is not, and the rules.
After finishing any step: tick it here, add a line to the session log, then commit and push.
Never redo a ticked item unless the owner asks for a change.

## Where things are

| What | Where |
|---|---|
| Code (this repo) | github.com/vineetsaini205-png/proline-website, branch `main` |
| Approved plan | Claude Docs: https://claude.ai/artifact/BbomKbPKuGQ3w2mU2rUbE9 |
| Approved first-screen design | https://claude.ai/artifact/5muNhLbEwLBg2W8et8yY3U (desktop + phone) |
| Live site | **https://www.prolineelectricalworks.com** (www is the main address; canonical URLs use www). New Cloudflare Pages project **proline-website** (Git-linked to `main`, build `npm run build`, output `dist`, NODE_VERSION 22) — every push to `main` redeploys in ~2 min. Bare domain prolineelectricalworks.com is also on the project and 301-redirects to www (Cloudflare → Rules → Redirect Rules → "Bare domain to www"). Old Direct Upload project "proline" was deleted by the owner on 24 Oct |
| Owner | Vineet Saini, Proline Electrical Works, Delhi |
| Billing app (invoices, proformas, POs) | Source `billing/` (see `billing/README.md`); runs as a Google Apps Script web app in the owner's Google account, data in the Sheet "Proline Billing", PDFs in Drive "Proline Billing/". Website link: /admin/billing/ |
| Stack | Astro 5 static site, Markdown content collections, Sveltia CMS at /admin, Cloudflare Pages |

Resume: `git clone https://github.com/vineetsaini205-png/proline-website && cd proline-website && npm install && npm run dev`
Build: `npm run build` (output in `dist/`). Content rules check: `node scripts/check-content.mjs`. Screenshots: `node scripts/shots.mjs <outDir> / /services/` (FULL=1 for full page).

## How the site is built (where to change what)

| To change | Edit |
|---|---|
| Phone, email, hours, offer strip, stats, clients, states, form URL | `src/data/site.json` |
| Menus and footer links | `src/data/nav.ts` |
| Fuel prices, public charging rates, CO2 factors | `src/data/rates.json` · state EV tariffs: `src/data/tariffs.json` |
| CMS screenshots (D1–D5, P1–P6) | `src/data/cms-screens.json` + files in `public/images/cms/` |
| Photos (blur boxes, alt text) | `scripts/photos/process.py` → `public/images/` + `src/data/images.json` |
| Service / charger / battery / audience / root pages | Markdown in `src/content/<collection>/` (schema: `src/content.config.ts`, template: `src/layouts/LandingPage.astro`) |
| Blog posts, FAQs | `src/content/blog/`, `src/content/faqs/` |
| Look and feel | `src/styles/global.css` (design tokens at the top) |
| Calculator maths | `src/lib/calc.ts` (shared by pages and browser scripts) |
| Schema.org data | `src/lib/schema.ts` |
| Logo | `src/assets/logo/` (Charge-O master SVGs; used by `Logo.astro`, the share-image scripts and, copied in, the billing PDFs and app). Favicons in `public/`. Share images: `node scripts/og-default.mjs`, `node scripts/og-cms.mjs`. Logo guide: don't stretch or recolour; at least 120 px wide on screen, smaller than that use the icon |
| How to write pages | `docs/content-brief.md` · approved plan copy: `docs/plan.md` |

## Owner's rules — never break these

1. **No prices anywhere** (no installation, charger, survey or CMS prices). Cost questions get the factors that decide cost + "Get a quote". Calculators use public tariffs/charging rates only; payback appears only when the visitor types their own quote.
2. **No AI assistant / chatbot on the site.** AI *search* bots are allowed (owner, 13 Nov: ChatGPT, Claude, Perplexity, DuckDuckGo can read and cite the site); AI *training* bots stay blocked (robots.txt; Cloudflare AI bot controls: Search = Allow, Training = Disallow AI Training). Google and Bing allowed.
3. **Location = "Delhi" only.** Home-based, no office, no street address, no map pin.
4. Phone/WhatsApp **+91 73038 87364** — calls 10 am–7 pm, WhatsApp any time. Email **Sales@prolineelectricalworks.com**. **Shown as text in the footer only (owner, 15 Nov: not in the header strip; 13 Nov: header and footer; hidden since 24 Oct).** The header keeps Call and WhatsApp buttons. The header strip reads "Connect with us for the best deal" (owner, 15 Nov). Page content still uses "WhatsApp us" / "Call us" links (tel: and wa.me); the checker flags the number in content files.
5. Facts allowed: 2 years in business · 1000+ chargers installed (owner, 15 Nov; was 500+ incl. DB boxes) · 200+ technicians · North, South and West India · 10 states: Maharashtra, Chhattisgarh, Tamil Nadu, Telangana, Delhi, Himachal Pradesh, Uttarakhand, Uttar Pradesh, Haryana, Madhya Pradesh · clients (owner, 13 Nov 17:30, all seven may be named): **Tata Motors, KIA, Bolt.Earth, ThunderPlus, Ultraviolette, Reliable Charge, Mtekpower**. Describe the relationship as "installation work for [client]" or "installed [brand] chargers at [site]", never "authorised partner". Numbers stay as they are until the owner sends separate counts (chargers, DB boxes, sites, cities, with a date).
6. **Do not invent** projects, testimonials, reviews, certifications/registrations, partner status, prices or response-time promises. "Authorised partner" only for a brand that authorised Proline in writing (none confirmed yet).
7. Site survey is **paid**; the fee is adjusted against the order if the customer goes ahead.
8. Proline CMS: claim only what works today. Not ready (keep off, or "on request"): a named live payment gateway, SMS sending, add-ons, OCPP 2.0.1. Deck screens are concept designs — label them so until real screenshots arrive (owner, 24 Oct: keep the "Concept design · sample data" label). Never publish deck slide 22 (commercial).
9. **AMC is offered** (owner, 24 Oct: "we can also work on AMCs") → `/services/ev-charger-amc/`. Still held until the owner answers: power approvals (`/services/ev-charging-power-approval/`).
13. Proline CMS business model (owner, 24 Oct): software the operator owns, built in their brand and handed over (not a charging network they join). **No commission on charging payments, no fee per charger per month.** Two ways to run it: CPO Edition on the customer's own server/cloud, or **hosted by Proline on Proline's servers at a low running cost with 24/7 support**. "24/7" is allowed for CMS support only (not installation). Hosted servers are in India (owner confirmed 24 Oct).
10. Hindi blogs/FAQs are phase 2 (at /hi/, written or checked by a Hindi speaker).
11. Photos: Pexels downloads from the owner. Owner (24 Oct): "do not blur if it is not required". We blur **only readable charger / charging-network brand marks** (Pexels licence: don't imply endorsement by brands in the image). Car badges and number plates stay. Tesla Supercharger photos are **not used** (the charger design itself is Tesla's, and Proline doesn't install them). **Own job photos** (owner's zip, 13 Nov; `scripts/photos/process-jobs.py`, originals never in git): GPS stamps cropped off, or map, plus code and coordinates blurred; customers' number plates and handwritten labels blurred; uncleared client brands blurred until the owner allows them (cleared: TATA, ThunderPlus, Bolt.Earth, KIA).
12. Commits end with the attribution lines in the session's instructions.
14. **Never say what Proline earns** (owner, 24 Oct: "we do not tell customer that we earn commission and how much we earn"): no commission, margin or mark-up that Proline earns on chargers, batteries or anything else, and no amounts. The CMS line "no commission on your charging payments" (Proline takes none) stays (owner, 24 Oct: "Keep it"). The checker flags "our commission/margin", "we earn a commission".
15. Batteries (owner confirmed 24 Oct): for scooter and e-rickshaw packs Proline supplies and matches the pack but does not fit it; it installs inverter, solar and station (BESS) batteries.
16. Unified Bharat eCharge (UBC, national charging network in the BHIM app, launched Aug 2026): owner says Proline CMS will connect customers to it, "in simple steps", now or later.
17. **Keep pages light** (owner, 24 Oct: "too much information on one page, very distracting"): home page = 7 short sections, chargers first (owner, 13 Nov; was 6); compact footer (4 columns, main pages only); smaller type scale. Long page text shows the first part with "Read the full page"; cost factors and steps sit in tap-to-open rows; CMS screens are tabs; CMS feature groups open on tap; the long CMS FAQ list shows 6 and folds the rest (`<Faqs show={6}>`). Folded text stays in the HTML (Google reads it). Don't add new sections to the home page or footer without asking.
18. **The firm's private details never go in this repository** (it is public on GitHub): no street address, GSTIN, PAN, bank account or IFSC in code, docs or tests. They live only in the billing app's Settings, in the owner's private Sheet "Proline Billing". Tests and samples use made-up details.

## Website strategy plan (adopted 13 Nov 2026, 17:30 IST)

The owner adopted the brand expert's plan ("proline-website-strategy-plan.md", kept outside this public repo). It overrides older layout rules where they differ: six-item menu (Choose a charger · Commercial charging · Installation · For charger brands · Proline CMS · Our work), home page headline "Compare charger brands. Get a Proline tie-up quote. Have it installed." with a real job photo (charger drawings lower down), new look (warm white, deep green buttons, Noto Sans), overlapping pages merged with 301 redirects (`public/_redirects`), calculator showing revenue, operating surplus and cash separately, four enquiry types. Released on branch `redesign` as a preview first; live only after the owner's OK. No "best deal" or "cheapest" wording: say "tie-up quote" and explain what it includes. Items that need the owner's facts (counts, team, coverage, warranty, case-study permissions, CMS status, credentials) are listed at the end of the plan and are not published until they arrive.

## Status

Legend: [x] done · [~] in progress · [ ] not started

### Setup
- [x] Repo created by owner and cloned; Astro 5.18 + sitemap + fonts installed (`package.json`)
- [x] Photos exported to `public/images/` (12 photos × 1600w + 800w WebP) by `scripts/photos/process.py`; sizes/alt in `src/data/images.json`
- [x] Working file (this file)
- [x] Astro config, base layout, header (dropdowns), footer, mobile WhatsApp/Call bar, global CSS with design tokens
- [x] Site data: `src/data/site.json`, `rates.json` (fuel 20 Oct 2026, CNG 29 Aug 2026), `tariffs.json` (BEE list), `cms-screens.json`
- [x] Content collections schema (`src/content.config.ts`), templates `LandingPage.astro`, `HubPage.astro`
- [x] CMS screens extracted from the deck → `public/images/cms/` (stand-ins, labelled "Concept design · sample data")
- [x] Charge-O logo (owner's logo pack, 25 Oct: "choose a best logo … replace it everywhere"; Charge-O chosen over Plug-P and Volt-Leaf): header and phone menu (colour), footer (white version), favicons (SVG that turns light in dark browser tabs, 32 px PNG, `favicon.ico`, Apple icon), schema logo `public/images/logo-512.png`, both share images
- [x] Open Graph images: `public/images/og-default.jpg` (`scripts/og-default.mjs`), per-photo crops in `public/images/og/`
- [x] Content checker `scripts/check-content.mjs` and writing guide `docs/content-brief.md`

### Pages (launch set, ~60)
Home
- [x] `/` (draft screenshots sent to owner 24 Oct) · rebuilt for release 1 on branch `release-1`, 13 Nov: 7 sections, chargers first (hero with 3 ways in, pick your car, 4 charger cards, proof with real job photos, how it works, FAQ, contact)

Services
- [x] `/services/` hub
- [x] `/services/ev-charger-installation/` (model page for writers)
- [x] `/services/home-ev-charger-installation/`
- [x] `/services/dc-fast-charger-installation/`
- [x] `/services/ev-charging-station-setup/`
- [x] `/services/site-survey/`
- [x] `/services/ev-charger-commissioning/`
- [x] `/services/ev-charger-earthing/`
- [x] `/services/ev-charger-cabling/`
- [x] `/services/ev-charger-db-box/`
- [x] `/services/ev-charging-civil-work/`
- [x] `/services/solar-installation/`
- [x] `/services/ev-charger-amc/` (owner confirmed AMC, 24 Oct) · held: `/services/ev-charging-power-approval/` (owner to confirm)

Proline CMS (copy from owner's `proline-cms-website-copy.md`, sections 1–9; section 10 = not-ready list)
- [x] `/cms/` (copy sections 1–9; section 10 limits applied; FAQs in `src/data/cms-faqs.ts`)
- [x] `/cms/features/` (re-titled "feature-rich")
- [x] `/cms/built-for-india/`
- [x] `/cms/white-label-self-hosted/` (re-titled "customisable"; CPO Edition + hosted by Proline)
- [x] `/cms/demo/`
- [x] `/cms/security/` (added 24 Oct: "safest CMS" searches)
- [x] `/cms/affordable-ev-charging-software/` (added 24 Oct: "cheapest CMS" searches — explains total cost and pricing model, no prices, never claims "cheapest")
- [x] `/blog/how-to-choose-ev-charging-cms/` (buyer's guide: "best / feature-rich / customisable CMS")

Chargers and products
- [x] `/chargers/` hub (cards fill from content) · 13 Nov: 11 charger types drawn as SVG (`ChargerArt.astro`, data in `src/data/charger-types.ts`) with typical size and a WhatsApp "Get a quote" each, plus a to-scale size lineup (`ChargerSizes.astro`)
- [x] `/chargers/for/` hub + 5 car pages (13 Nov, `src/content/cars/`): Tata Nexon.ev, Tata Punch.ev, MG Windsor, Mahindra BE 6, Hyundai Creta Electric. Figures only from the carmakers' own pages, with the source linked on each page. Landing pages can show a charger drawing in the header (`art:` field) when there is no photo
- [x] `/chargers/ac-chargers/`
- [x] `/chargers/dc-fast-chargers/` (+ "Inside a DC charger" widget: done, `src/components/widgets/DcInside.astro`, shown via `widget: dc-inside`)
- [x] `/chargers/2w-3w-chargers/`
- [x] `/chargers/bus-truck-chargers/`
- [x] `/chargers/white-label-chargers/` (+ "Your brand on the charger" widget: done, `WhiteLabel.astro`, via `widget: white-label`)
- [x] `/batteries/` hub (cards fill from content)
- [x] `/batteries/2-wheeler-batteries/`
- [x] `/batteries/e-rickshaw-batteries/`
- [x] `/batteries/inverter-solar-batteries/`
- [x] `/batteries/bess-for-ev-charging/`
- [x] `/solar-ev-charging/`

Who we serve
- [x] `/for/` hub (cards fill from content)
- [x] `/for/charge-point-operators/`
- [x] `/for/charger-brands/`
- [x] `/for/ev-makers-and-dealers/`
- [x] `/for/businesses/`
- [x] `/for/housing-societies/`
- [x] `/for/fleets/`
- [x] `/for/government-and-psu/`

Tools (result first, no contact wall, no Proline prices)
- [x] `/tools/` hub
- [x] `/tools/ev-charging-station-earnings-calculator/` (BEE tariffs, GST, ToD, payback on own quote; tested in browser)
- [x] `/tools/ev-vs-petrol-savings-calculator/` (added 24 Oct for "EV cost saving" searches; tested)
- [x] `/tools/charger-finder/` (rules in `src/lib/finder.ts`)
- [x] `/tools/installation-checklist/` (rules in `src/lib/checklist.ts`, printable)
- [x] `/tools/ev-charging-opportunity-checker/` (owner, 15 Nov: pincode/city → earning opportunity). Live lookups from the visitor's browser: India Post pincode data (api.postalpincode.in) + OpenStreetMap Nominatim for the location, Overpass (3 servers in turn) for chargers within 5 km and busy places within 2 km. State EV growth and share from Vahan (Solentra's compilation, dated), NITI Aayog IEMI 2025, Lok Sabha charging-station counts: all in `src/data/ev-states.json` with sources; update every few months. Rules and bands in `src/lib/opportunity.ts`, printed on the page. Vahan has no public API and no pincode figures, so growth is state-level and the page says so. No earnings promise: earnings go to the calculator (`?state=` prefilled). Privacy policy says where the pincode goes
- [x] Opportunity checker as an SEO and lead page (owner, 15 Nov 03:22): title "EV Charging Station Location & Earning Potential Check", H1 "Is this a good location for an EV charging station?", FAQs in searchers' words (is my location good, how much can I earn at my location, best location in India, is it profitable), sections on what makes a good location and the earning potential, and a state-by-state table (EVs registered, change on 2025, EVs per 100 new vehicles, public stations, NITI index). Menu label "Location checker". Lead step: the rating shows at once; the full report opens after a phone number or email ("Our sales person will connect with you"), sent to the enquiry Sheet as a Charging station enquiry with need "Charging station location check", the place and the result in Details. If saving fails the report still opens, with a WhatsApp link. Once given, the same browser is not asked again. Shared helpers in `src/lib/lead.ts` (also used by `forms.ts`). Linked from the station guide, businesses page, earnings blog and DC chargers page
- [x] Home hero animation from the owner's file (`HeroAnimation.astro`, 15 Nov): car on charge in three scenes (home and office AC, workplace AC, commercial DC), scene buttons, pause; container queries so it fits the hero column; replaced `HeroChargers.astro` (removed)
- [x] Charger types from the owner's charger-range file (`ChargerTypes.astro`, 15 Nov): 11 animated drawings, All / Home & AC / DC filters, "Where it fits", Get a quote on WhatsApp; copy in `src/data/charger-types.ts` (owner's short names, categories and "where it fits"; power labels kept at 3.3 kW for the home socket and portable charger, as on our job photos, where the owner's file said 2.3 kW). Used on the home page (sideways strip on phones), /chargers/ and /chargers/for/

Resources
- [x] `/start-an-ev-charging-station/`
- [x] `/coverage/` (state list by region + BEE EV tariffs; no India map)
- [x] `/blog/` list and post template (`ArticlePage.astro`)
- [x] 3 posts: `/blog/ev-charging-station-earnings/`, `/blog/home-ev-charger-installation-guide/`, `/blog/ev-vs-petrol-savings/` (figures match `src/lib/calc.ts`)
- [x] `/faq/` page (groups fill from `src/content/faqs/`; CMS group from `cms-faqs.ts`)
- [x] `/ask/`
- [x] `/brands/` (client names as text until logo files arrive)

Company
- [x] `/about/`
- [x] `/contact/`
- [x] `/partner-with-us/`
- [x] `/brand-partners/`
- [x] `/join-as-technician/`
- [x] `/privacy-policy/` (owner should have it checked)
- [x] `/terms/` (owner should have it checked)
- [x] `404`

### Billing app (owner request 24 Oct: invoice, proforma with annexure, PO; draft/final; series; GST; Drive; email to Sales@)
- [x] Source in `billing/src` (shared GST maths, Apps Script server, pdfmake PDF layout, app); tests: `billing/test/*` (13 maths checks, 15 server checks with in-memory Google services, PDF samples, full UI flow in Chromium)
- [x] Installed in the owner's Google account, 24 Oct: Sheet "Proline Billing" (tabs Settings, Series, Parties, Registrations, Products, Documents, Register, Log; starter items added) with its Apps Script project; web app deployment **version 2**, Execute as Me, access **Only myself** (an anonymous visit is sent to Google sign-in — checked). Drive folder "Proline Billing/2026-27/…" is made on the first PDF. Update steps: `billing/README.md` → "Updating the live app"
- [x] Owner, 25 Oct (early hours): number dropdown on each draft (next in series / cancelled number given again / typed, with GST warnings), number style PEW/2627/07 (year as 2627, 2 digits, set in Settings), Amend and Cancel from the document list (amendment keeps a history and the old PDF), Import tab for documents (incl. past issued and cancelled invoices), customers/vendors and items from .xlsx/.csv/pasted rows, with templates; Paste lines from Excel on a draft. Tests: 15 maths, 22 server, full UI flow
- [x] PDF format (owner, 25 Oct): keep the app's own layout; **no HSN tax-summary table and no UPI QR code**; tax shown by rate in the totals. Owner's old Word invoices: use nothing from them (no logo, no details)
- [x] Charge-O logo (owner, 25 Oct): the full logo heads the tax invoice, proforma and PO PDFs with the firm details below it (an uploaded logo would keep the small square slot with the trade name); white icon in the app header; Proline tab icon. Live as web app **version 5**
- [x] Website link https://www.prolineelectricalworks.com/admin/billing/ (`public/admin/billing/index.html`, noindex) → the web app's /exec address
- [x] Signed black-and-white PDF (owner, 24 Nov): stamp + signature image in Settings (Signature and stamp), **Signed B&W PDF** button on final documents, setting for every PDF or only that download. Tests: 16 maths, 26 server, PDF samples incl. a B&W one, full UI flow
- [x] Delivery challan (owner, 24 Nov): **+ Challan**, bill to / ship to, HSN and quantities, optional rates, approx. value of goods, no GST, vehicle and e-way bill fields, series PEW-DC, three copies in the final PDF, receiver's signature. **Make delivery challan** on a final proforma or invoice. Tests: 16 maths, 26 server, PDF samples, full UI flow
- [x] Quotation and "On this PDF" (owner, 4 Dec): **+ Quote** (title QUOTATION, series PEW-QT, valid till, delivery period, payment terms, enquiry ref.; GST as on a proforma; not in the Register; no bank details by default); **Make proforma** and **Make tax invoice** from a quotation (its number printed as "Quotation ref."), **Make quotation** from a proforma. On every document: its own phone and email, and the authorised signatory and bank details on or off (Signed B&W PDF always prints the signatory). Tests: 17 maths, 27 server, PDF samples, full UI flow. Live as web app **version 17** (4 Dec)
- [~] Settings, 25 Oct: legal name, address, PIN, bank name, IFSC and branch filled from the owner's GST certificate and cancelled cheque (values kept only in the Sheet, rule 18). Owner still types the GSTIN (PAN fills itself) and the account number, and uploads a signature if wanted. Then: "Continue after" if invoices were already issued this financial year; HSN codes and GST rates checked with the CA. No real documents made yet (test documents were not finalised, so no numbers are used and nothing was emailed)

### Release 1: sell chargers (branch `release-1`, preview first, merge to `main` only after the owner's OK)
- [x] Owner rules 2, 4 and 17 updated; robots.txt lets AI search bots in, keeps training bots out
- [x] Charger types guide with drawings and sizes (`/chargers/`)
- [x] 5 car-model pages and their hub (`/chargers/for/`)
- [x] 10 job photos processed (WebP, under 120 KB each) and used on the home page and the DB box, earthing, civil work and housing society pages
- [x] Menu: Chargers · Installation · Stations · Partners · Proline CMS (Tools and guides moved to the footer and the phone menu)
- [x] Phone number as text in the header (desktop and tablet) and the footer; the phone menu's call button shows it too
- [x] New home page (rule 17)
- [x] Owner review of the preview, then merge to `main` (owner, 13 Nov 09:00 IST: "make it live")

### Redesign to the strategy plan (branch `redesign`, preview first; owner, 13 Nov 17:30)
- [x] New look: Noto Sans (self-hosted), warm white page, deep green buttons, 6 px corners, sentence-case labels, 17 px body text on phones
- [x] Menu: Choose a charger · Commercial charging · Installation · For charger brands · Proline CMS · Our work; Call and WhatsApp always visible; phones: logo and menu, Call/WhatsApp bar at the bottom
- [x] Merged with 301 redirects (`public/_redirects`): /services/ → installation; station setup and /for/charge-point-operators/ → /start-an-ev-charging-station/; /partner-with-us/ and /brand-partners/ → /for/charger-brands/ (the "commission or resale margin" line is gone, rule 14); bus/truck chargers → /for/fleets/; four CMS sub-pages → /cms/; /tools/ and the charger finder → /chargers/#help-me-choose; /ask/ → /contact/
- [x] Home page in the plan's seven sections: headline "Compare charger brands. Get a Proline tie-up quote. Have it installed.", four audience routes, Reliable Charge DC station photo, proof, how we help you choose (with what the tie-up quote includes and the charger drawings), two documented jobs, on-site steps, brands and CMS, FAQ and form
- [x] /projects/ (Our work): the 3.3 kW Jambhulni home job (18 May 2026), the 7.4 kW basement network, DC sites; no customer names or exact addresses
- [x] /chargers/: Help me choose (finder) at the top, car links, charger drawings and sizes; /brands/ explains how we compare brands and what our tie-ups mean
- [x] Earnings calculator: revenue, operating surplus and cash after loan shown separately; blank costs listed, not counted as zero; low/base/high; payback from monthly cash with a 30%→12-month ramp-up; "not within 10 years" when it never pays back
- [x] Forms: four types with the plan's required fields; reference number (in the Details column of the Sheet); success only when the web app answers ok, then /thank-you/ (noindex); otherwise a clear "not saved" with WhatsApp and Call. Page-specific WhatsApp openers
- [x] Titles and descriptions from the plan for main pages and car pages; all seven client names
- [x] Owner review of the preview, then merge to `main` (owner, 13 Nov 18:07 IST: "make it live fully")
- [ ] Later phases (plan section 11): guides 1–20, Delhi page, Hindi pages (need a Hindi checker, rule 10), case-study pages, Google Business Profile, paid-search test. Most need the facts listed at the end of the plan

### Site-wide
- [x] Enquiry forms (8 variants, `QuoteForm.astro` + `src/scripts/forms.ts`) → **live** Google Apps Script web app (owner's Sheet "Website Inquiry", tab "Enquiries"; Apps Script project "Proline website enquiries", deployed 24 Oct as the owner, access Anyone). URL in `site.json` → `formEndpoint`. Test row sent 24 Oct and arrived. If the script changes: Deploy → Manage deployments → Edit → New version (same URL)
- [x] SEO: titles ≤ 60, descriptions, canonical, Open Graph, sitemap, robots.txt (AI training bots blocked; AI search bots allowed since 13 Nov), breadcrumbs (`npm run check:seo`)
- [x] Schema: Organization/Electrician (Delhi, no street; hours left out until days are confirmed), Service, BreadcrumbList, BlogPosting, FAQPage, SoftwareApplication (/cms/), WebApplication (tools)
- [x] Brand search: "Proline Electrical Works" in home title, `alternateName` Proline / Proline EV / Proline Electrical / Proline CMS
- [x] `/admin` (Sveltia CMS 0.230.1, `public/admin/config.yml`): blog, FAQs, all page collections, site settings, rates, tariffs, CMS screenshots. Sign-in setup is owner's step (GO-LIVE 6)
- [x] Cloudflare `_headers` (security, caching, noindex on *.pages.dev)
- [x] Checks: build passes, no broken internal links (`npm run check:links`), titles/descriptions (`npm run check:seo`), no sideways scrolling on phones 320–412 px wide (header button gets a short label under 400 px)
- [x] Go-live guide `docs/GO-LIVE.md`
- [x] Lighter layout (owner approved 24 Oct, rule 17): home page 10,300 → 3,850 px tall on a laptop; service pages about half; CMS features page 17,200 → 6,200 px on a phone; compact footer; smaller type; form heading fixed (it was white on white in the dark contact band)
- [x] Packaging: not needed. The site deploys from GitHub to Cloudflare Pages on every push (a `dist/` zip was only for the manual-upload fallback)

## Waiting on the owner (site works without these; add when they arrive)
- UV Supercharge photo (30 Oct, 3.07.10 PM): is it a real job photo? Its sign has garbled lettering ("Tomoorok") and made-up icons, which AI images have, so it is not used yet
- Reliable Charge DC station photo: processed with the brand blurred (`job-dc-station`) but not placed; may the brand show?
- Coverage list (deck: North + West India; site: 10 states incl. TN, Telangana, Chhattisgarh, MP) · workmanship warranty (deck says both "1 months" and "12-month") · EV Infura deck material under Proline's name
- Which charger brands Proline sells/works with (for /brands/ and charger pages; no brand names shown until then)
- Real CMS screenshots (5 desktop, 6 phone) and a public PDF of the CMS deck without slide 22
- Which CMS features are live at launch (copy section 10)
- Power approvals: offered or not? (AMC: yes, 24 Oct) · Which Tata company (Tata Power EZ Charge / Tata Motors)?
- Project stories, client quotes (with permission), registrations (GST, Udyam, licence) — none received, so none shown
- GitHub logins for admin users

## Decisions log
- 23 Oct: plan approved; build in chat; Astro on Cloudflare Pages.
- 24 Oct: Pexels photos approved ("these photos look good and professional"). Blur only charger/network brand marks (owner: no unneeded blur). Two photos brought back (solar-canopy-tall, ev-pedestal-crossover) now that car badges may stay.
- 24 Oct: add EV vs petrol savings calculator at launch; target searches: Proline (brand), EV charger installation, charging station earnings, EV cost savings.
- 24 Oct: coverage shown as a state list, not an India map (map borders are legally sensitive in India).
- 24 Oct: owner wants the CMS found for "cheapest, safest, feature-full, customisable CMS" searches. No superlative claims (no prices on site; ASCI needs proof for "cheapest"): cost-of-ownership page (one-time licence + yearly maintenance, payments to operator's own account, no commission to Proline — owner asked to confirm), security page, Features page re-titled "feature-rich", white-label page re-titled "customisable", buyer's guide blog. Removed "AI assistant" from the CMS add-on list (owner said no AI assistant).

- 13 Nov: owner wants the home page to open with "buy a charger or set up a station, we get you the best charger and the best deal" and without the numbers line. "Best deal" is used; "cheapest" is not (a cheapest-price claim needs proof, see 24 Oct).

## Session log
- 24 Oct 2026: photos re-exported with minimal blur; PROGRESS.md created; first push.
- 24 Oct 2026: skeleton, homepage, templates and hubs built and pushed. Seven writers drafting Markdown in parallel: services (10), chargers (5), batteries (4) + /solar-ev-charging/, audiences (7), blog (3), start-a-station guide + FAQs. If a session ends before they report back, check which files exist in `src/content/` and run the checker; write only the missing ones.
- 24 Oct 2026: CMS pages (7), tools (4 + hub), company and resource pages, blog template, widgets built and pushed. Owner asked for cheapest/safest/feature-rich/customisable CMS searches → security + cost pages, re-titles, buyer's guide. Owner confirmed: no commission, no per-charger fee, hosted option with 24/7 support.
- 24 Oct 2026: enquiry Sheet connected: Apps Script set up in the owner's Sheet via Chrome (owner approved permissions), web app deployed, test enquiry arrived, URL added to site.json.
- 24 Oct 2026 (15:45 IST): the first writers stopped at 14:44 when a request was interrupted. Done by then: services ev-charger-installation, home, dc-fast, earthing, cabling; chargers/ac-chargers; pages/start-an-ev-charging-station; blog/how-to-choose-ev-charging-cms. Relaunched 8 writers for everything else (6 services, 4 chargers, 4 batteries + solar-ev-charging, 7 audiences, 3 blog posts, FAQs). If they stop again: check `ls src/content/*/` and write only what is missing.
- 24 Oct 2026: **site live** at https://www.prolineelectricalworks.com (owner: "put online … directly, I do not require a test"). New Git-linked Pages project proline-website; www moved from the old project; bare domain added and redirected to www (301, path and query kept). Zoho MX/TXT records untouched.
- 24 Oct 2026: writers finished services (6), chargers (4), audiences (4) and 3 blog posts; reviewed and pushed. Fixes: Type 6 is DC-only and Type 7 (LECCS) is AC+DC (brief, finder, start guide, FAQ, dealers page); "free advice and installation" reworded so installation never reads as free; signage and single-line diagram removed as unconfirmed services; customers never asked to open a DB cover; 3.3 kW breaker: 16 A for a socket, 20 A wired.
- 24 Oct 2026: last writers finished (4 battery pages, /solar-ev-charging/, businesses, housing societies, fleets); all ~60 launch pages are in. Type 6/7 fixed on the fleets and 2-wheeler battery pages too. Fixed sideways scrolling on 360 px phones (header button label, long email in contact lists). Content, link and SEO checks: 0 problems.
- 24 Oct 2026 (evening): owner asked: hide the phone number (done: buttons/links only), never say what Proline earns (rule 14), AMC confirmed (page added), batteries rule confirmed, UBC government network (added to CMS pages), check public charging prices (still match: AC ₹8–15, DC ₹15–25 across Procharge, NextCharge and network lists), CMS photos from the PPT (already the deck screens), admin picture uploads (added: upload field + automatic WebP), billing app (built and tested; install pending). Decluttering and footer: proposal sent, waiting for approval.
- 24 Oct 2026 (night): owner approved the decluttering (compact footer, shorter home page, fold long sections, smaller type: "less congested"); done and pushed (rule 17). Owner kept the CMS "no commission" line and the concept-design label. Billing app installed in the owner's Google account (web app v2, Only myself) and linked at /admin/billing/; owner still to fill Settings (GSTIN, address, bank).
- 25 Oct 2026: live check in the owner's Chrome: home page (6 sections, 4 footer columns, no phone number in text), service page folding, and /admin/billing/ opening the billing app on Settings. Sample PDFs of the tax invoice, proforma with annexure and PO (marked SAMPLE) sent to the owner. The PDF test sample's ship-to moved to a Delhi site (a Haryana site with a Delhi place of supply was a bad example).
- 25 Oct 2026: owner looked at their old Word invoices, then chose to keep the app's own layout and numbering and use nothing from the Word files. Removed the HSN tax-summary table and the UPI QR code from the PDFs (totals now list CGST/SGST/IGST by rate; terms sit beside the signature so each copy fits one page). Fixed the dialog autofocus stealing the cursor from a field already in use (made the app test fail at random). Billing web app updated to the new version.
- 25 Oct 2026: owner sent the GST certificate and a cancelled cheque to build the firm's details into the invoice maker. Filled them into billing Settings (not into code: the repo is public). The GSTIN and account number are left for the owner to type.
- 25 Oct 2026: owner asked for number choice with warnings, their series (PEW/2627/0001 issued, 0002–0004 cancelled and reusable, 05 and 06 issued, next 07), Excel/CSV/paste import with templates, and cancel/amend from the list. Built and tested (15 maths, 22 server checks, full UI flow), pushed, and deployed at 11:02 on 25 Oct as billing web app **version 4**. Numbering set in the live Settings: PEW, year 2627, 2 digits, tax invoices continue after 6 (next PEW/2627/07), PEW/2627/0002–0004 listed to give again. Proforma and PO series start at PEW-PI/2627/01 and PEW-PO/2627/01.
- 25 Oct 2026: owner sent a logo pack (Plug-P, Volt-Leaf, Charge-O) and asked for the best one everywhere. Chose Charge-O (the plan's logo; clearest wordmark; the power-ring O reads as charging; works small). Website: header, phone menu, footer (white version), favicons incl. `favicon.ico`, schema logo, both share images. Billing: full logo on invoice, proforma and PO PDFs, white icon in the app header, tab icon; web app version 5 live and checked. Site checks 0 problems; no sideways scrolling 320–412 px; billing tests 15 maths, 23 server, full UI flow.
- 25 Oct 2026: owner: site still too crowded on phones; compared with Tata Power EZ Charge (franchise page) and Statiq (home) on phone width. Plan sent (phone-first cleanup: one idea per screen, photo heroes, swipe rows/tabs/tap-to-open blocks, lighter chrome, footer groups; no words, URLs, titles or schema removed). Waiting for approval and two decisions: bottom bar style; client logo files and own install photos.
- 25 Oct 2026: owner said "do" to the phone cleanup plan. Built on branch `phone-cleanup` (preview https://phone-cleanup.proline-website.pages.dev, noindex): home, service template (H2 parts tap-to-open at build time via `src/lib/rehype-sections.mjs`), CMS page, contact block, footer groups, slimmer bottom bar. Every content sentence checked against the previous build. Waiting for the owner's OK to merge into `main`; then update rule 17.
- 2 Nov 2026: billing PDFs (owner): registrations written "GSTIN : … | PAN : … | Udyam : …" ("|" also between phone and email; customer GSTINs as "GSTIN : …"), and the number/date block is "Invoice No. : …", "Date : …" set against the right margin instead of far-apart columns. Web app **version 6** live (same address). Final invoices already in Drive keep their old PDF; "Download PDF" makes the new look.
- 2 Nov 2026: billing units Rmt, LS, Cu m, Sq ft added (web app **version 7**). Owner's civil-work BOQ entered as a proforma **draft** (5 SITC lines, SAC 995454 at 18%, BOQ notes in Note; customer to be added by the owner's details). Owner to confirm the CWC pipe rate (2 Rmt × ₹1,200, so taxable ₹40,400, not the sheet's ₹39,200).
- 2 Nov 2026: billing **version 8**: "Generate PDF again" on final documents (same number and date, saved details, current layout; replaces the Drive PDF, old file to the bin for 30 days; optional email). Amend now replaces the old PDF too (no renamed copy; reason and totals stay in the history). Tests: 15 maths, 24 server, full UI flow. Owner had meanwhile finalised the BOQ proforma as PEW-PI/2627/01.
- 4 Nov 2026: customer PO and proforma references added to the two Ujoy invoice drafts (₹1,47,967: PO-26-27/1020 dt. 26-10-2026, proforma PEW/2627/384; ₹38,253: proforma PEW/2627/392, no PO received yet). PEW/2627/07 already carried PO-26-27/1019. Amend confirm text corrected in source (old PDF is replaced, not kept); goes live with the next web-app version.
- 4 Nov 2026: Ujoy PO-26-27/1073 dt. 04-11-2026 (₹38,253.24) received and added to the ₹38,253 invoice draft. All three Ujoy invoices now carry PO and proforma references.
- 4 Nov 2026: owner asked to finalise both Ujoy drafts: PEW/2627/08 (₹1,47,967, PO-26-27/1020) and PEW/2627/09 (₹38,253, PO-26-27/1073), dated 04-11-2026, PDFs in Drive, no email sent. Next invoice number PEW/2627/10.
- 5 Nov 2026: owner said PDF text too small to read when printed: all PDF font sizes raised about 20% (body 8.5→10.4, item table 8→9.8, firm details 7.8→9.5), spacing tightened so a short invoice copy still fits one page. Web app **version 9**.
- 6 Nov 2026: "PROFORMA INVOICE" / "PURCHASE ORDER" titles were wrapping after the larger text: long titles now 14.5 pt (web app **version 10**). Proforma **draft** for Ujoy: civil work (5 charger foundations, 1 panel foundation, 50 m trench, cable laying, restoration), 1 Lot × ₹37,000, SAC 995454, IGST 18%, total ₹43,660.
- 11 Nov 2026: PEW-PI/2627/02 (Ujoy) amended as per owner's revised BOQ: panel foundation 1 × 3,000; charger stand foundations 5 × 2,200; trench excavation 90 Rmt × 220; earthing pit with RCC chamber 1 × 4,000 (SAC 995461); four new terms. ₹37,800 + IGST 6,804 = ₹44,604. PDF replaced, no email.
- 12–13 Nov 2026: SEO and leads plan written as a Claude doc ("Proline SEO and Leads Plan": Final plan, Strategy, Build plan, Profiles and AI search). Rebuild planned in 4 releases (sell chargers, show the work, vendor work, CMS and growth). AI-generated charger images dropped; charger pages will use real job photos and simple drawings. Waiting on owner decisions: prices (rule 1), phone as text (rule 4), AI search bots (rule 2), 7-section home page (rule 17), coverage list, warranty, client brands in photos, EV Infura material.
- 13 Nov 2026: release 1 built on branch `release-1` (preview, not live): 5 car-model charger pages from the carmakers' own figures, `/chargers/for/` hub, 10 job photos (GPS stamps cropped or blurred, plates blurred), new 7-section home page (chargers first), new menu, phone number as text in header and footer. Content, links and SEO checks 0 problems; no sideways scrolling at 360–1440 px; home page about 126 KB. Owner decisions still open: merge, UV Supercharge photo, Reliable Charge brand, coverage, warranty, EV Infura.
- 13 Nov 2026 (09:00 IST): owner said "make it live": `release-1` merged into `main` (fast-forward) and deployed to www.prolineelectricalworks.com.
- 13 Nov 2026 (16:20 IST): home page hero rewritten as the owner asked: "Planning to buy an EV charger or set up a charging station?", three why-us ticks (many brands compared, best deal when you buy and install with us, stations end to end), buttons "Charger for my vehicle" and "Set up a charging station", WhatsApp link "Get the best deal". The "500+ chargers … TATA · ThunderPlus …" line removed from the hero (numbers stay in the Our work section).
- 13 Nov 2026 (16:26 IST): owner asked to replace the hero site photo with chargers, to show what Proline sells: the hero now shows 6 charger drawings (7.4 kW and 11 kW wallboxes, 22 kW AC post, 2W/3W DC, 60 kW and 120 kW DC), each linking to its page, plus "All 11 charger types and sizes". On phones they come straight after the heading as a sideways-swipe row. The canopy photo stays on the civil work page.
- 13 Nov 2026 (evening): owner adopted the brand expert's strategy plan ("this is our plan for the website make it"); answers: preview first, follow the plan's home page fully, keep the numbers, name all seven clients, merge pages as listed. Built on branch `redesign`: new look and menu, merges with redirects, new home and Our work pages, calculator rebuilt, enquiry forms with references and an honest result, plan titles. Checks: content, links and SEO 0 problems; no sideways scrolling 360–1440 px; home page about 173 KB. Waiting for the owner's OK to merge.
- 13 Nov 2026 (18:07 IST): owner said "make it live fully": `redesign` merged into `main` (fast-forward) and deployed to www.prolineelectricalworks.com, with the 301 redirects.
- 15 Nov 2026 (02:13 IST): owner asked to hide the phone number in the header strip and make its line "Connect with us for the best deal". Done and live; the number stays in the footer and behind the Call buttons.
- 15 Nov 2026 (02:16 IST): home hero text, as the owner asked: "Connect with us for the charger that best fits your vehicle, site and budget" and "We help you save money … give you our best quote". Live.
- 15 Nov 2026 (02:19 IST): home hero call button now reads "Call us" (no number shown), and the "We visit your site. There is no showroom…" line under the buttons is removed (owner). Live.
- 15 Nov 2026 (02:20 IST): owner asked to replace the home hero photo with a picture of many charger types: the hero now shows a drawn, gently animated scene (`HeroChargers.astro`): 7.4 and 11 kW wall boxes on a home/office wall, and a 22 kW AC post, 2W/3W DC, 60 kW and 120 kW DC under a station canopy, each linking to its page. Motion stops for visitors who turn off animations. The Reliable Charge photo stays on /projects/. Live.
- 15 Nov 2026 (02:24 IST): owner: proof heading is now "Installation work for CPOs, parking areas and homes" (not carmakers), 1000+ chargers installed (was 500+ incl. DB boxes, changed site-wide), and proof photos added: Reliable Charge DC station (CPO), Bolt.Earth basement points (parking area), home DB box. The only Ultraviolette picture in the owner's files looks AI-made, so it is not used; waiting for a real photo of an Ultraviolette job.
- 15 Nov 2026 (02:55 IST): owner asked for an earning-opportunity check (footfall, nearby chargers, EV growth, earnings) on the home page and a pincode/city tool. Added the "Earning opportunity" card to What we check (links to the tool), and `/tools/ev-charging-opportunity-checker/` with live OpenStreetMap data and dated state figures (Vahan, NITI Aayog IEMI 2025, Lok Sabha). Menu: Commercial charging and Tools. Calculator takes `?state=`. Privacy policy updated. Tested with mocked services (rating, partial result when Overpass is down, unknown pincode, escaping of map names) and live in Chrome on the preview (110037, 400001, 176215, Kharar). overpass-api.de was "at capacity" and answers without CORS when busy, so OSM France's server is tried first. Rating recalibrated so High is rare: footfall 45, room for a charger 15, state growth 20, state share 20; High 75+, Medium 55–74. Pincode centroids can be off (400001 lands near the docks): the page says to type an area or landmark for a particular site. Live (checked 110001 on the live site: Medium, 68/100, in about 10 s).
- 15 Nov 2026 (03:36 IST): owner sent two design files (hero animation, charger range) and asked to make the opportunity checker a search page for questions like "is this a good location for a charger" and "earning potential at <place>", and to collect a phone number or email ("our sales person will connect you"). Done: hero animation and charger types ported as components; checker retitled and extended (location advice, earning potential, state table, search-style FAQs) with the phone-or-email step before the full report. Tested with mocked services and a mocked enquiry endpoint (no test rows sent to the real Sheet).
- 15 Nov 2026 (03:44 IST): owner: hero animation too big (not in one screen) and should merge with the background. Now no card or white panels (transparent, with a soft green glow), shorter stage (1.7:1, the drawing in the lower 80%), slimmer scene buttons and footnote row, and at most 600 px wide when the hero is one column. Top-aligned in the hero: on a 1280×585 window the whole animation (about 416 px) shows on the first screen.
- 15 Nov 2026 (04:22 IST): owner: home proof photo 'Parking area' now the shielded charger on a steel stand (another photo from the same basement job), caption without a brand name. Jobs section: the home DB box job is replaced by the Ultraviolette DC charging station (owner's photo, 3.07.10 PM; I said it looked AI-made, owner confirmed it is a real site photo; cropped to leave out another firm's kiosk). Its card says only what the photo shows until the owner sends the job details (site, what was needed, what Proline did). The home job stays on /projects/.
- 15 Nov 2026 (04:40 IST): owner asked for more of the popular EVs on the car list ("like Tata Curvv"). Added 10 car charger pages from 2026 sales leaders, written from each maker's published figures (generator: `scripts/cars/new-cars-2026-11-15.py`, sources at the end of each page): Tata Curvv.ev, Tiago.ev, Harrier.ev, Mahindra XEV 9S, XEV 9e, MG ZS EV, Comet EV, Maruti e Vitara, Kia Carens Clavis EV, VinFast VF6. Gaps said plainly: XEV 9e AC times are Mahindra's BE 6 figures for the same batteries; VinFast publishes no AC time (our estimate, labelled); Harrier.ev figures are Tata's as reported by Autocar India and CarDekho. Car list (nav `cars`) now 15, grouped by maker; home 'Your car' line and /chargers/ list them all.
- 21 Nov 2026: owner sent Bolt.Earth's (Ujoy) electrical material BOQ: first made as a web page, then (owner: "not web", "that is PI") entered in the billing app as a proforma **draft** for Ujoy: 12 lines, IGST 18%, taxable ₹47,772, total ₹56,371 (the tax invoice draft made first was deleted). The owner finalised it on 21 Nov as PEW-PI/2627/03.
- 24 Nov 2026 (10:00 IST): owner asked for a delivery challan from Proline, bill to Ujoy, ship to Addverb Technologies (Noida) as per Bolt.Earth's DC_HI_Park.docx, value about ₹49,000, vehicle DL1LAC0348. The app had no challan, so added one (see the Billing app list): no GST, approx. value of goods, series PEW-DC, three copies, receiver's signature. Tests: 16 maths, 26 server, PDF samples, full UI flow incl. phone.
- 24 Nov 2026 (10:15–10:30 IST): billing web app **version 11** (delivery challans) deployed, then **version 12** (a challan line without a rate shows empty, not 0). Challan **draft** made for the owner, not finalised (finalising gives PEW-DC/2627/01 and saves the PDF in triplicate): bill to Ujoy Technology Pvt Ltd (registered HSR Layout address, GSTIN on file), ship to Addverb Technologies Limited, Industrial Plot No 5, Sector 156 Phase-II, New Okhla Industrial Development Area, Gautam Budh Nagar, Noida – 203202, UP; the docx's 10 lines with HSN from the BOQ (4 Way DB taken as the BOQ's IP65 4-way junction box, 39259090); approx. value ₹49,000; vehicle DL1LAC0348; place of supply Karnataka (29) as on the proforma; Purpose left for the owner.
- 24 Nov 2026 (10:25–10:45 IST): owner: finalise the challan, no email, Purpose "For own use": done, **PEW-DC/2627/01** (PDF in Drive). Owner then asked for a tax invoice from proforma PEW-PI/2627/03 with the Addverb ship-to and vehicle DL1LAC0348: made with "Make tax invoice", finalised on the owner's OK as **PEW/2627/10** (₹56,371, IGST, PDF in Drive, no email). Owner had forgotten the rubber stamp: black-and-white copies of both with the firm's stamp (taken from the owner's own stamped invoice scan) were made outside the app and sent; nothing of the stamp is in this repo. Billing **version 13**: Vehicle no. on proformas (carried to the invoice or challan made from one); "made from …" message fixed (it showed no number).
- 24 Nov 2026 (10:50–11:10 IST): owner asked to keep his signature and stamp in the app so he can send stamped and signed black-and-white invoices when the rubber stamp is not with him. Made one transparent image of his stamp with his signature across it (from his own stamped invoice scans; not in this repo), added **Signed B&W PDF** (black and white palette, logo and images in grey) and the setting "Print the signature and stamp" (default: only on that download). Web app **version 15** (version 14 went out before the editor had kept the new code, so it repeated version 13; when updating, check the editor shows the new build line before saving and deploying). Image saved in Settings → Signature and stamp through a one-off function run from the editor and removed straight after; checked live: preview, setting and the Signed B&W PDF button on PEW/2627/10.
- 24 Nov 2026 (11:05–11:20 IST): owner: amend PEW/2627/10 with every rate 18% lower, shown as plain rates (no discount column), no "amended" mention on the invoice, and a signed black-and-white copy. Amended in the app (same number and date; reason kept only in the app's history; PDF in Drive replaced; no email): taxable ₹39,173.12, IGST ₹7,051.16, total ₹46,224. Rates rounded to paise (e.g. lugs ₹4.76 and ₹4.35). Signed B&W copy sent.
- 24 Nov 2026 (22:10–22:35 IST): owner, on his phone (Claude in Chrome not reachable), asked for a proforma from Proline to Techgreen innovation as per an estimate he sent: 4 civil-work lines (tile removal and excavation at two locations ₹8,000 and ₹37,000, ramp ₹6,000, all SAC 9954 as on the estimate; anchor plate and bolts ₹7,000, HSN 7326), GST 18%, ₹58,000 + GST = ₹68,440. He then asked for the app link and an Excel file to import it himself: made in the app's own import layout (one Draft proforma; the customer is matched by name, so no GSTIN or address in the file) and test-imported in the test page: 1 draft proforma, 4 lines, ₹68,440, no errors. Not finalised; it gets the next PEW-PI number when the owner finalises it. When it becomes a tax invoice, the three civil lines need a 6-digit SAC.
- 26 Nov 2026 (11:30–11:50 IST): the owner had imported and finalised the Techgreen proforma himself (PEW-PI/2627/04, ₹68,440). He sent his scanned copy of **PEW/2627/08** (Ujoy, 4 Nov, ₹1,47,967) and asked to amend its shipping address to a site in Pathradi (Tehsil Manesar), Haryana 122413, with a signed black-and-white copy. Amended in the app: same number, date and amounts; place of supply stays Karnataka (29), IGST; the ship-to name is left empty because none was given; the reason is kept in the history; new PDF in Drive; no email. The app's new PDF and a local render with the app's layout code matched word for word, and the signed B&W copy was sent.
- 26 Nov 2026 (12:12–12:30 IST): owner: the 18% lower rates on **PEW/2627/10** were a mistake; amend it back to the original. Amended again in the app with the 12 original (proforma PEW-PI/2627/03) rates: taxable ₹47,772, IGST ₹8,598.96, total ₹56,371; same number and date; Addverb ship-to and vehicle number unchanged; the reason is kept in the history; new PDF in Drive; no email. The app's PDF and the local render matched word for word, and the signed B&W copy was sent.
- 26 Nov 2026 (12:20–12:50 IST): **e-way bill 781693199900** generated for PEW/2627/08 on the owner's OK, after he logged in to the e-way bill portal himself in Chrome. It is a "Combination" type: goods loaded at the supplier in Rohini, Delhi, bill to Ujoy, ship to Horizon Industrial Park (Pathradi, Haryana). Road, 3-wheeler, 114 km, valid until 27 Nov. All 21 lines, ₹1,47,967. The portal rejected HSN 72123000 (GI strip) as invalid, so 721230 is used on the e-way bill; the invoice still shows 72123000. VAHAN did not find the vehicle number, and the owner confirmed it. A copy (stitched from the portal's print page) was sent.
- 3 Dec 2026 (10:02–10:15 IST): owner sent a BOQ Excel (EV charger installation, 18 lines, ₹1,16,265) and asked for a proforma for Ujoy, made in the app through his Chrome. The lines were pasted with "Paste lines from Excel"; HSN codes are as in the BOQ (earthing with installation on SAC 995461 as a service); GST 18%, IGST; ship-to same as bill to. Finalised on his OK as **PEW-PI/2627/05**, ₹1,37,193; PDF in Drive; no email. He asked for a colour copy with no signature or stamp: a local render with the app's layout code, matched word for word against the app's PDF, was sent.
- 4 Dec 2026 (12:47–13:10 IST): owner asked for a site-survey quotation for a new customer (an individual), made in the app. The app has no quotation type, so it is a proforma: Site survey (SAC 998346, from the item list), 17 visits × ₹3,000 + 18% GST = ₹60,180. The survey sites are all in Uttar Pradesh (Agra 1, Allahabad 6, Varanasi 10), so place of supply and ship-to/site are Uttar Pradesh and the tax is IGST; the 17 locations from his Excel are on an annexure page. Terms: his own proforma terms with the materials wording changed to the surveys, plus the rate line. The customer was added as unregistered, Uttar Pradesh, name and phone only (his choice). Kept as a **draft** at his request (not numbered yet; PEW-PI/2627/06 is next). A colour draft copy (local render with the app's layout code) was sent for checking.
- 4 Dec 2026 (13:10–14:00 IST): owner asked what a quotation is versus a proforma, and for a quotation in the billing app with the flexibility a proforma lacks: a different phone number and email on a document, and no authorised signatory when it is not needed. Built: Quotation type (+ Quote), the "On this PDF" options on every document type, and the quotation ↔ proforma conversions. Deployed as web app **version 16** (13:22), then **version 17** (13:26: Make quotation also on a final proforma); both files checked in the editor after a reload (new build line, same length as the build) before deploying; checked live: + Quote screen (next number PEW-QT/2627/01), On this PDF card, Make quotation on PEW-PI/2627/06. Meanwhile the owner had finalised the survey proforma himself as **PEW-PI/2627/06** (₹60,180, unchanged from the draft); its colour copy without signature (local render, matched word for word against the Drive PDF) was sent.
- 4 Dec 2026 (13:30–13:45 IST): owner asked for the survey quotation for the same customer, with the business number and a staff email printed on it. Made in the app with **Make quotation** from PEW-PI/2627/06: same customer, sites, line and annexure; On this PDF: business phone and the staff email given by the owner, no bank details, signatory block off (his choice); terms: his advance terms, the rate line, "valid until the date shown" and Delhi jurisdiction; valid till 19 Dec 2026 (15 days, his choice). Finalised on his OK as **PEW-QT/2627/01** (₹60,180, IGST, PDF in Drive, not emailed). Colour copy (local render, matched word for word against the Drive PDF) sent.
