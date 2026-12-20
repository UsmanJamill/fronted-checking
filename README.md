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
| `src/app/(shop)` | Website pages |
| `src/app/(admin)` | Admin panel pages |
| `src/app/api` | Product lists and search |
| `src/components` | Header, Navigation, Hero, ProductCard, ProductGallery, CartDrawer, Search, Popup, Footer and so on |
| `src/data` | Products, collections, menus, homepage and page text (JSON) |
| `src/store` | Cart, recently viewed, orders and profile (saved in the visitor's browser) |
| `src/styles` | `variables.css` holds the colours; `theme/` is the Kalles theme's CSS; `global.css` and `responsive.css` are ours |
| `public/assets` | Original images, icons and fonts |
| `reference` | Screenshots and measurements of the original, asset inventory, reports |

## Admin panel

Open `/admin` (any email and password works for now). It is a working sample: changes are kept in your browser and do not reach the website until a backend is added. Orders placed on the website in the same browser do show up there, with a popup.

The code is in `src/admin`, with its own styles. Addresses are in `src/app/(admin)/admin`.

## Changing products

Edit `src/data/products/products.json` (prices, titles, stock, images) and `details.json` (descriptions). In `collections.json`, the numbers under `products` are positions in `products.json`, starting at 0.

Menus are in `src/data/navigation/navigation.json`. The homepage banners, round categories and product sections are in `src/data/home.json`.

To re-colour the site, edit `src/styles/variables.css`.

The design uses the CSS of Kalles, a paid Shopify theme. Do not reuse it for other shops; commit `e481ee2` has a design without it.

## Payment details and the sample account

- **Bank details:** edit `src/data/payment.json`, replace the QR image it points to, then set `"sample"` to `false` to remove the warning.
- **Sample orders and profile:** edit `src/data/account.json`.

## What needs a real backend

- **Orders and payment.** The order form at `/checkout` checks the customer's details, opens WhatsApp or their email app with the order written out, then shows a confirmation page. The customer still has to press Send. Orders do not reach a database, and no payment is checked.
- **Customer accounts.** The "Continue with Google" button is not connected, and `/account` is a sample account. Orders and profile details are only saved in the customer's own browser.
- **Contact and product questions.** These open the visitor's own email app.
- **Shipping rates and live stock.** Delivery is arranged with the customer.

More: [routes](reference/routes.md), [comparison and gaps](reference/comparison-report.md).
