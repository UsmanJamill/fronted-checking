# Furniture City

A Next.js rebuild of the Furniture City (Lahore) storefront, trimmed to 10 collections and 25 products.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

For production: `npm run build`, then `npm run start`. Set `SITE_URL` (for example `https://example.com`) so `/sitemap.xml` uses your address.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app` | Pages and API routes |
| `src/components` | Header, Navigation, Hero, ProductCard, ProductGallery, CartDrawer, Search, Popup, Footer and so on |
| `src/data` | Products, collections, menus, homepage and page text (JSON) |
| `src/store` | Cart, wishlist, compare and recently viewed (saved in the visitor's browser) |
| `src/styles/theme` | The original theme's CSS; `variables.css`, `global.css` and `responsive.css` are ours |
| `public/assets` | Original images, icons and fonts |
| `reference` | Screenshots and measurements of the original, asset inventory, reports |

## Changing products

Edit `src/data/products/products.json` (prices, titles, stock, images) and `details.json` (descriptions). In `collections.json`, the numbers under `products` are positions in `products.json`, starting at 0.

`npm run data` regenerates all of `src/data` from the saved copy of the old site, so it overwrites manual edits. It also needs `reference/raw/html`, which is not in the repository.

## What needs a real backend

- **Checkout and payment.** `/checkout` says it is not connected, and offers to send the order by WhatsApp or email.
- **Customer accounts.** The forms validate, then say nothing was sent.
- **Newsletter.** The address is validated but not stored.
- **Contact and product questions.** These open the visitor's own email app.
- **Coupons, shipping rates and live stock.** Coupons are only noted on the order; shipping repeats the store's stated policy.

More: [routes](reference/routes.md), [comparison and gaps](reference/comparison-report.md), [missing assets](reference/missing-assets.md).
