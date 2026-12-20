# Furniture City

A Next.js rebuild of the Furniture City (Lahore) storefront, trimmed to 10 collections and 25 products.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

For production: `npm run build`, then `npm run start`. Set `SITE_URL` (for example `https://example.com`) to your real address. The sitemap and the photos in shared links need it.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app` | Pages and API routes |
| `src/components` | Header, Navigation, Hero, ProductCard, ProductGallery, CartDrawer, Search, Popup, Footer and so on |
| `src/data` | Products, collections, menus, homepage and page text (JSON) |
| `src/store` | Cart, recently viewed, orders and profile (saved in the visitor's browser) |
| `src/styles/theme` | The original theme's CSS; `variables.css`, `global.css` and `responsive.css` are ours |
| `public/assets` | Original images, icons and fonts |
| `reference` | Screenshots and measurements of the original, asset inventory, reports |

## Changing products

Edit `src/data/products/products.json` (prices, titles, stock, images) and `details.json` (descriptions). In `collections.json`, the numbers under `products` are positions in `products.json`, starting at 0.

`npm run data` regenerates all of `src/data` from the saved copy of the old site, so it overwrites manual edits. It also needs `reference/raw/html`, which is not in the repository.

## Payment details and the sample account

- **Bank details:** edit `src/data/payment.json`, replace the QR image it points to, then set `"sample"` to `false` to remove the warning.
- **Sample orders and profile:** edit `src/data/account.json`.

## What needs a real backend

- **Orders and payment.** The order form at `/checkout` checks the customer's details, opens WhatsApp or their email app with the order written out, then shows a confirmation page. The customer still has to press Send. Orders do not reach a database, and no payment is checked.
- **Customer accounts.** The "Continue with Google" button is not connected, and `/account` is a sample account. Orders and profile details are only saved in the customer's own browser.
- **Contact and product questions.** These open the visitor's own email app.
- **Shipping rates and live stock.** Delivery is arranged with the customer.

More: [routes](reference/routes.md), [comparison and gaps](reference/comparison-report.md), [missing assets](reference/missing-assets.md).
