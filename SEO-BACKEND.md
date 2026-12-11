# TexStudio: SEO now, and what moves to the backend, cloud and admin

Status 2026-12-11. The prototype is a static MPA with demo data (`assets/js/data.js`). Every SEO tag on it is generated from the data and from templates in `_tools/build_v3.py` + `assets/js/app.js`. Nothing is written by hand per page.

## 1. What already works (static site)

| What | Where it is generated | Notes |
|---|---|---|
| `<title>` and `meta description` | `build_v3.py` (strings `seo_*`), product/category pages in `app.js` | The build fails if a title is over 60 characters or a description over 160 |
| `canonical` | Static pages and **product pages**: in the HTML. Catalog: `app.js` | On the catalog, canonical is deliberately missing from the raw HTML so there are never two of them (Google's rule for canonical set by JS) |
| `hreflang` uk / ru / en + `x-default` → UA | Same as canonical, plus in `sitemap.xml` | Absolute URLs from `SITE` |
| Open Graph + Twitter card | `build_v3.py`, product pages in `app.js` | `assets/img/og.jpg` 1200×630; on a product page, its own image |
| JSON-LD `Store` (LocalBusiness) | Home, Contacts | Confirmed facts only: address, phone, email, hours, Instagram, 2016. No coordinates, price range or rating, because we don't have them |
| JSON-LD `WebSite` | Home | |
| JSON-LD `BreadcrumbList` | Catalog, product, contacts, colour card | |
| JSON-LD `Product` + `Offer` | Product page, in the HTML (`build_v3.py → product_ld`) | `price` is the price of one sale unit (1 pc = a cut of `len` m); the per-metre price goes in `UnitPriceSpecification` (MTR). `brand` appears only where the data has one |
| `sitemap.xml` | `build_v3.py` → `sitemap()` | 522 URLs: pages, groups, subcategories, products × 3 languages, with `xhtml:link` alternates |
| `robots.txt` | `build_v3.py` | Blocks `sort=`; points to the sitemap |
| `noindex` | `app.js` | Search results (`?q=`) and unknown `?id=` |
| Product pages | `build_v3.py → product()` | A separate static file for each product and language with a slug: `merezhyvo-neelastychne-15-sm.html`, `ru/kruzhevo-…`, `en/rigid-lace-…`. H1, price, description, specs, breadcrumbs, meta and schema are in the HTML; JS only handles colour, quantity and cart. Old `product.html?id=` redirects |
| Product photos | `assets/img/p/<id>.webp` (+ `.jpg` for OG/schema) | Real photos from texstudio.com.ua, matched by category. The demo product names and colours do NOT match the photos: they will once there is a real catalogue |

Plugin validator (claude-seo `schema_ecommerce_validate`): Product passes with 0 critical and 0 high. Open medium items: `shippingDetails` and `hasMerchantReturnPolicy`. Delivery and return terms are not published yet, so nothing was invented for them.

The domain is controlled by `TS_SITE` (default `https://texstudio.com.ua`, an assumption). Run `TS_SITE=https://… python3 build_v3.py <folder>`.

## 2. Weak points of the static version (fixed only by the backend)

1. **Product pages are already static (slug + HTML).** What's left on `?cat=` is the catalog: categories should become clean `/ru/catalog/merezhyvo/` and be rendered on the server.
2. **Catalog rendered by JS.** Google renders JS, but on a delay. Social networks and Bing get an empty template for the category.
3. **Demo data.** These pages must not go to the live domain: fake prices would get into the index and the Merchant Center.

## 3. What moves to the backend / cloud

- **SSR or SSG (ISR).** Product, category and subcategory pages are rendered on the server with the same tags as now. The build templates and `app.js → seo()` are the specification of what to output.
- **Routing and slugs.** `slug` is unique per language. When it changes, the old URL gets a 301 to the new one (a redirects table).
- **301s from Prom.ua.** Before switching the domain, export all current `texstudio.com.ua/ua/...` URLs (products and groups), map them to the new ones, and serve 301s. Without this, the indexed pages and links will be lost.
- **sitemap.** Generated on demand / when the catalogue changes. Split into a sitemap index (pages, categories, products per language), `lastmod` = when the item was updated.
- **hreflang from the database.** A translation exists → an alternate is emitted. No translation → no link to that language (no empty pages).
- **Images.** CDN with resizing (WebP/AVIF, `srcset`), at least 3 photos per product, `alt` from the name + colour.
- **Product variants.** Colours are now one product. If colours get their own SKU/stock levels: `ProductGroup` + `variesBy: color` and separate offers.
- **Merchant Center / Google Shopping.** Product feed from the database (the same price and availability as on the page).
- **Analytics.** Google Search Console (+ Bing Webmaster), GA4 or an alternative; IndexNow when products are updated.

## 4. Admin fields that SEO needs

| Entity | Fields |
|---|---|
| Product | name UA/RU/EN, slug ×3, SEO title ×3 (optional, otherwise from the template), meta description ×3, description ×3 (unique, ≥ 200 words for key items), photos + alt, SKU, price per metre/unit, **cut length**, availability, colours (+ SKU per colour, if any), brand/manufacturer, country, composition, `noindex` flag |
| Category / subcategory | name and slug ×3, SEO title/description ×3, category intro text ×3, cover image |
| Site | delivery and return terms (→ `shippingDetails`, `hasMerchantReturnPolicy`), address/hours (→ `Store`), redirects, FAQ |
| Reviews | Only real ones from customers, with moderation. Only then `aggregateRating` |

## 5. Before launch (checklist)

- [ ] Real catalogue and prices instead of `data.js`; real photos instead of the renders.
- [ ] Delivery and return terms published → added to the schema.
- [ ] 301 map from the old Prom URLs.
- [ ] Final domain in `TS_SITE`; sitemap added to Search Console.
- [ ] Rich Results Test on 3–5 products and categories in each language.
- [ ] Home page H1: currently it is the first slide's heading («Мереживо з Італії…»). Better to have a separate H1 about the shop (wording to be agreed).
