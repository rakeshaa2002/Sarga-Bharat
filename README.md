# Sarga Bharat Industries — Website

A multi-page corporate website for Sarga Bharat Industries ("From Indian to Indians · Make in India | Built for
the World"). It presents the company's product range (NBC bearings, timing belts and pulleys, rack and pinion,
pillow blocks and bearing units, machine guideways, cutting tools), its CNC / VMC machining services and the
industries it serves, and invites B2B enquiries by form or WhatsApp.

The company's own **CRM** is part of the same project, at `/admin`: leads, quotations, GST invoices and payments. See
[CRM](#crm) for how to connect its database and email.

## Tech stack

- React 19 + TypeScript, built with Vite
- React Router 7, with every page pre-rendered to static HTML at build time (for search engines)
- Tailwind CSS v4 (design tokens in `src/theme.css`, animation keyframes in `src/index.css`)
- Framer Motion through `LazyMotion` with `domMax` (scroll reveals, tab and filter transitions, layout animation)
- Lucide React icons
- Archivo variable font, self-hosted through `@fontsource-variable/archivo`
- CRM: one Vercel function (`api/index.ts`), Postgres (`pg`), Nodemailer and pdf-lib

## Getting started

Requires Node.js 20.19+ or 22.12+ (developed with Node 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Start the development server with hot reload     |
| `npm run build`     | Type-check, build, pre-render every page to `dist/` |
| `npm run preview`   | Serve the production build locally               |
| `npm run typecheck` | Run the TypeScript compiler only                 |
| `npm run lint`      | Lint with oxlint                                 |
| `npm test`          | Check the CRM end to end on an in-memory database |

### Deploying

The site is deployed on Vercel from the `main` branch (`vercel.json`). The public address is set in `.env`; change
it when a custom domain is added, since canonical links, the sitemap and structured data use it:

```bash
VITE_SITE_URL=https://sargabharatindustries.com
```

`npm run build` runs three steps: the browser build, a server build of `src/entry-server.tsx`, and
`scripts/prerender.mjs`, which writes `dist/<page>/index.html` for every page with its own title, description,
keywords, canonical and hreflang (en-IN) links, Open Graph tags and structured data, plus `404.html`,
`sitemap.xml` and `robots.txt`.
In the browser, React attaches to that HTML. The public pages are static files; only the CRM and the saving of enquiries
need the API, which runs on Vercel.

## SEO

Search targeting is buyers across India, with the company's Bengaluru (Bangalore) office as its base. Each product
category has its own page aimed at the words buyers use, for example "NBC bearings distributor Bengaluru", "timing
belt supplier India", "rack and pinion supplier India", "UCP pillow block bearing", "linear guideways India",
"carbide cutting tools India" and "CNC machining services India".

- Page titles, descriptions, keywords and structured data live in `src/lib/seo.ts`. The category keywords are in
  `catalogue.ts` and `machining.ts`.
- Structured data: Organization / LocalBusiness with an offer catalogue, and WebSite (`index.html`); breadcrumbs,
  FAQ, item lists and the machining Service (per page, from `seo.ts`). FAQ data is generated from the same
  questions that are shown on the page, so the two cannot drift apart.
- After deploying, submit `/sitemap.xml` in Google Search Console (the verification file is in `public/`).

## Pages

| Address | Page |
| --- | --- |
| `/` | Home: hero with product search, key figures, product range, NBC bearings, machining, industries, support process, strengths, questions |
| `/products` | The six product categories, the machining services and the PDF downloads (`#downloads`) |
| `/products/<category>` | One page per category: benefits, range, technical table, applications, selection guide, questions |
| `/products/<bearing>` | One page per bearing type: photo, section drawing, related bearings, quote request |
| `/products/nbc-bearings/part-numbers` | NBC part number finder: 3,120 numbers by type and series, with a quote list |
| `/products/nbc-bearings/by-vehicle` | NBC bearings by vehicle: two-wheelers, cars, utility vehicles, trucks and tractors |
| `/products/nbc-bearings/codes` | Reads a bearing number part by part; lists NBC's prefix, cage, design and suffix codes |
| `/products/nbc-bearings/grease` | NBC AP3 and gel grease: pack sizes, storage and use |
| `/cnc-machining` | CNC / VMC machining: capabilities, services, technical table, infrastructure, quality, what to send for a quote |
| `/industries` | The twelve industries (`#industry-<id>` anchors) and what is supplied to them |
| `/solutions/automotive`, `/solutions/industrial` | Bearings by application (`/solutions` redirects to automotive) |
| `/technologies` | Six specialised bearing technologies (`#tech-<id>` anchors) |
| `/about` | Company profile, credentials, vision, mission, values, capabilities, strengths |
| `/contact` | WhatsApp, phone, email, office, GST registration and the enquiry form |

The four NBC tool pages load their code and data only when one of them is opened (`src/pages/nbc/load.ts`), so the
part number list does not slow down the rest of the site. They are still pre-rendered in full.

Categories and bearing types share the `/products/<id>` address space, so their ids must not clash.
Addresses and page links are defined in `src/lib/routes.ts`; the routes in `src/App.tsx`.

A floating WhatsApp button (bottom right) opens a chat with **+91 84314 66700** with a pre-filled greeting. A floating Call now button above it
dials the same number.

```
src/
  App.tsx                      routes and shared layout
  main.tsx / entry-server.tsx  browser entry / pre-render entry
  pages/                       one component per page; pages/nbc/ holds the four NBC tool pages
  index.css                    Tailwind import, colour/type tokens, animations
  data/
    catalogue.ts               the six product categories: range, technical tables, guides, questions, keywords
    machining.ts               CNC / VMC machining services
    industries.ts              the twelve industries
    bearings.ts                the ten bearing types, sector solutions, technologies
    enquiry.ts, faqs.ts        enquiry form options; home page questions
    bearing-sections.ts        geometry of the 10 bearing half-section drawings
    nbc.ts                     NBC bearing groups, tool pages, brand facts, questions (loaded with the site)
    nbc-numbers.ts             the 3,120 NBC part numbers with their case quantities (loaded on demand)
    nbc-fitments.ts            bearings by vehicle; nbc-codes.ts: number codes; nbc-grease.ts: grease packs
    downloads.ts               the brochure and range book PDFs offered for download
    company.ts                 name, taglines, profile, credentials, strengths, offices, phone, email, WhatsApp
    navigation.ts              menu and mega menu, built from the files above
  components/
    layout/                    Header, Footer, PageHeader, Seo, ScrollManager
    sections/                  content blocks used by the pages
    contact/                   EnquiryForm and its validation
    nbc/                       header, number drawing and quote list of the NBC tool pages
    ui/                        BrandLogo, MechanismArt, SpecTable, BearingSpinner, WhatsAppButton, Reveal, …
  context/                     passes "Enquire now" choices to the form
  hooks/                       scroll state
  lib/                         routes, SEO metadata, search, NBC number search and decoder, scrolling, motion presets, enquiry (WhatsApp)
scripts/prerender.mjs          writes the static HTML for each page, sitemap.xml and robots.txt
public/
  images/photos/               responsive WebP photographs
  images/brand/                Sarga Bharat logo: header lockup, full logo, monogram
```

## Editing content

- **Product categories:** `src/data/catalogue.ts`; **machining:** `machining.ts`; **industries:** `industries.ts`;
  **bearing types, solutions and technologies:** `bearings.ts`. The pages, menus, footer links, search, page
  metadata and the enquiry form's options are all built from these files, so an entry added there appears everywhere.
- **Company details and statements:** `src/data/company.ts`. The WhatsApp number is stored once there
  (`whatsapp.number`, in the international format `91XXXXXXXXXX`); every WhatsApp link uses it.
- **NBC part numbers, vehicles, codes and grease:** the `nbc*.ts` files in `src/data/`. In `nbc-numbers.ts` each entry
  is `number:case quantity`. When NBC issues a new range book, update these files and the edition named on the pages.
- **PDF downloads:** `src/data/downloads.ts` describes the two files in `public/documents/`: the company brochure and
  the NBC Product Range Book. To replace one, keep its file name, then update its page count, size and cover picture
  (`cover-*` in `public/images/photos/`). Both are served with `noindex` (`vercel.json`), so that search engines show
  the site's pages rather than the PDFs.
- **Bearing drawings:** each type in `bearings.ts` names a drawing in `bearing-sections.ts`. The drawings are
  schematic half-sections in a 160 × 128 coordinate space with the bearing axis along `y = 120`.

**Content accuracy rule:** the product ranges, technical tables, applications, industries, credentials and strengths
come from the company brochure (December 2026). The selection guides, the answers to common questions and the
one-line descriptions of bearing types are general engineering guidance and add no figures of their own. Don't add
years in business, certifications, customer names, statistics, prices or specifications until the company has
confirmed them.

The NBC part numbers, case quantities, vehicle fitments, number codes, grease details and brand facts come from NBC's
Product Range Book (NEI Ltd, February 2023), with obvious spelling mistakes in vehicle names corrected. It lists what
NBC makes, not what the company has in stock, and the pages say so. Vehicle names are used only to show fitment. The
book is NEI's copyright. It is offered as an unchanged PDF with a picture of its cover; its photos and the NBC logo are
not used elsewhere on the site. `isNbcType()` keeps the NBC name
off the four-row roller bearing page, the one type that neither the brochure nor the book lists as NBC.

The GST details and certificate (`public/documents/`) come from the company's GST REG-06 of 27 November
2026.

## Search

The hero search is a local search over the data files (no product database). It matches categories, range items,
bearing types, machining services, sector solutions, technologies and industries, including common terms such as
"UCP", "HTD", "LM guide", "taper" or "insulated". Choosing a result
opens its page. Text with three or more digits, such as "6205 ZZ", also offers a search of the NBC part numbers. If
nothing matches, the visitor can send the search text to the enquiry form.

The part number finder ignores spaces and dashes and understands common seal codes from other makers (`2RS`, `2Z`). A
search can be linked to directly: `/products/nbc-bearings/part-numbers?q=6205&type=ball`.

## Enquiry form

The form validates on the client: required fields, email format, a phone number of 10 to 13 digits, and a minimum
message length. It shows inline errors, moves focus to the first invalid field, and announces a summary to screen
readers. Every "Enquire" link pre-selects the matching product or service. In the part number finder, visitors add
numbers and quantities to a quote list, then send it on WhatsApp or carry it into the form.

**Submissions go to WhatsApp.** A valid submission opens a WhatsApp chat with +91 84314 66700 in a new tab, with
every field already written into the message; the visitor presses Send in WhatsApp to deliver it. On phones this
opens the WhatsApp app, on computers WhatsApp Web or the desktop app. If the browser blocks the new tab, the
confirmation panel offers an "Open WhatsApp" button instead. The message format is set by `enquiryMessage()` in
`src/lib/enquiry.ts`.

The enquiry is also **saved as a lead in the CRM** (`POST /api/enquiry`), and the office gets an email. If that fails, for
example because the database isn't connected yet, WhatsApp still works and the visitor sees no error.

## CRM

Sign in at `https://sargabharatindustries.com/admin`. It is hidden from search engines and not linked from the site.

**What it does**

- **Today:** follow-ups due, overdue invoices, open quotations, sales by month
- **Leads:** website enquiries arrive by themselves; add the ones from calls, WhatsApp, visits or portals. Each has a stage,
  a history of calls and notes, and a next follow-up date. List or drag-and-drop board
- **Quotations:** made from a lead in one step. Typing an NBC number (6205, or 6205 2RS) fills the line. Sent by email with the
  PDF attached, or by WhatsApp as a private link. Accepted quotations become invoices
- **Invoices:** GST tax invoices with CGST + SGST or IGST chosen by the place of supply, HSN summary and amount in words.
  Payments, reminders for overdue ones, and a sales register (CSV) for the accountant
- **Customers, price list, settings:** company and bank details, terms, number prefixes, people and their access

**Rules it keeps**

- An invoice gets its number when it is *issued*: numbers run without gaps, restart each April and stay within the 16
  characters GST allows. An issued invoice can't be edited or deleted, only cancelled, and the number stays on record.
- Totals are always worked out on the server, in whole paise (`computeTotals()` in `shared/crm.ts`).
- Papers keep the customer and company details they were made with.
- Staff can do daily work. Owners can also change settings, manage people, delete leads, remove payments and cancel invoices.

GST rates and HSN codes are typed in or come from the price list. 18% and HSN 8482 (ball and roller bearings) are filled in as
a starting point; have the accountant confirm the codes in use. The CRM does not create e-invoices (IRN), e-way bills or
credit notes.

### Connecting it (once, in Vercel)

1. **Database.** Project > Storage > Create Database > Neon (Postgres). Choose the region nearest India and connect it to
   the project. This adds `DATABASE_URL`. The tables are created on first use.
2. **Settings.** Project > Settings > Environment Variables, for Production:

   | Name | Value |
   | --- | --- |
   | `ADMIN_EMAIL` | Email address of the owner's sign-in |
   | `ADMIN_PASSWORD` | A first password of at least 10 characters |
   | `SMTP_USER` | The Gmail address that sends the mail |
   | `SMTP_PASS` | An app password for it: turn on 2-Step Verification in the Google account, then create one at myaccount.google.com/apppasswords. The normal password does not work |
   | `CRON_SECRET` | Any long random text; allows the morning summary email |

   For a mail provider other than Gmail also set `SMTP_HOST`, `SMTP_PORT` (465 or 587) and `MAIL_FROM`.
3. **Redeploy**, open `/admin` and sign in. Then change the password (the key icon), fill in the bank details under Settings and
   send a test email.

`ADMIN_EMAIL` and `ADMIN_PASSWORD` only create the first account. Afterwards they have no effect and `ADMIN_PASSWORD` can be
removed. Never put any of these values in the repository.

### Working on it

`npm run dev` runs the CRM at `http://localhost:5173/admin` without any setup beyond `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`:
it uses a Postgres inside Node, kept in `.data/`, and saves emails to `.data/mail/` instead of sending them.

```
api/index.ts      the one Vercel function; hands every /api request to server/app.ts
server/           routes, database and migrations (db.ts), sign-in (auth.ts), PDFs (pdf.ts), email (mail.ts)
shared/crm.ts     types, GST and money arithmetic, numbering; used by the server and the screens
src/admin/        the screens (a separate page, so visitors never download them)
tests/            end-to-end checks of the API
```

To change the tables, add an entry to `migrations` in `server/db.ts`; never edit one that has been released. The daily
summary is scheduled in `vercel.json` (03:00 UTC, 8:30 in India).

## Motion

- One page-load sequence in the hero (text, drawing-sheet border, photo, detail view)
- Scroll reveals on sections and staggered grids, once per element
- An animated line drawing on each category page (`MechanismArt`): belt drive, rack and pinion, pillow block,
  guideway, end mill and machining centre. Meshing parts are timed to stay in step
- On the NBC pages: a part number that splits into labelled parts, grease packs drawn to relative size, and a
  triple-lip seal that keeps dust out (pillow block page)
- Counting key figures, a product name ticker, a scroll progress bar under the header, and a self-drawing process line
- Animated filter pill and card reflow in All Bearing Types; animated tab indicator and panel transitions in Solutions
- Rotating bearings: the inner ring turns at shaft speed and the ball set at about 0.4×, like a real bearing's cage
- `prefers-reduced-motion` turns off movement, rotation and smooth scrolling (content still appears)

## Accessibility and performance

- Semantic landmarks, one `h1`, ordered headings, skip link, visible keyboard focus
- ARIA combobox search, tab pattern for sectors (arrow keys, Home, End), disclosure-pattern menus
- The mobile menu makes the page `inert` and returns focus on close
- Colour contrast meets WCAG AA, including WhatsApp green text (`#15803d`, 5.0:1)
- Responsive WebP images with `srcset`, lazy loading below the fold, a preloaded hero image, and a 1200×630 OG image

Lighthouse on the production build before the brochure and NBC content was added (25 October 2026): desktop 100 for Performance, Accessibility, Best Practices
and SEO; mobile Performance 90, Accessibility 100, Best Practices 100, SEO 100.

## Image sources

- **Logo** is the supplied Sarga Bharat Industries artwork, edited (December 2026) to read "Sarga Bharat Industries" without
  "Pvt. Ltd.", as the company asked, cut into a header lockup, the full logo (footer, and PNG
  for structured data) and the monogram (hero). The favicon, Apple touch icon and `og-image.jpg` use the same
  artwork. The cut-outs are for white or very light backgrounds, since the white stripe of the swoosh is transparent.
- **Drawings** are original SVG illustrations (`BearingSectionDrawing`, `BearingSpinner`, `MechanismArt`,
  `NumberArt`, `SealArt`).
- **Product, industry and machining pictures** (`hero-products`, `cat-*`, `cnc-*`, `app-*`, `about-facility`, and
  `ind-` followed by an industry name) are cut from the company brochure and enlarged. The brochure pages are only
  about 1000 pixels wide, so replace these with the original artwork or real photographs when they are available.
  `about-facility` is a general shop-floor picture; it is not presented as the company's own premises.
- **Other photographs** are from Unsplash, used under the [Unsplash License](https://unsplash.com/license), which allows
  free commercial use without attribution. They are listed here for traceability:

| File prefix             | Source                                  |
| ----------------------- | --------------------------------------- |
| hero-tapered-bearing    | https://unsplash.com/photos/Ww-KZ1lOxM8 |
| about-bearing-housing   | https://unsplash.com/photos/hTfSNWFCnjk |
| auto-wheel-hub          | https://unsplash.com/photos/EpT-ZetoKm8 |
| auto-two-wheeler        | https://unsplash.com/photos/IJfpVYlRv5I |
| auto-commercial-vehicle | https://unsplash.com/photos/6uQIlR9vnDI |
| auto-tractor            | https://unsplash.com/photos/unZZmYZqXLY |
| auto-electric-vehicle   | https://unsplash.com/photos/lGrYPbLF4p4 |
| ind-electric-motor      | https://unsplash.com/photos/W_V16LUnHYo |
| ind-conveyor            | https://unsplash.com/photos/qCB_-fzt35s |
| ind-heavy-duty          | https://unsplash.com/photos/bWFcqGQMtv4 |
| ind-gearbox             | https://unsplash.com/photos/uRnWbdawNLo |
| rail-vande-bharat       | https://unsplash.com/photos/2b66lz7RJnI |
| rail-axle-box           | https://unsplash.com/photos/CfSE-yO-0bQ |
| rail-wheelset           | https://unsplash.com/photos/qLCM3T2I0Ks |
| rail-freight            | https://unsplash.com/photos/PJUbLL5g9BY |

To replace a photo, export WebP files at the same widths with the same `<name>-<width>.webp` names into
`public/images/photos/`.
