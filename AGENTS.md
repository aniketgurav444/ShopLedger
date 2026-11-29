# ShopLedger

## Stack

Node.js application using Express and `body-parser`; browser assets are served from `public/`.
Persistent application data is stored in `data/db.json` and accessed through `lib/store.js`.

## Module map

- `routes/customers.js`: customer listing and Khata settlement endpoints.
- `routes/orders.js`: order listing, creation, retrieval, and cancellation endpoints.
- `routes/products.js`: product catalog and active-coupon endpoints.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, and export endpoints.
- `lib/coupons.js`: coupon normalization, validation, calculation, and listing.
- `lib/dates.js`: date formatting, normalization, and fiscal-year calculation.
- `lib/inventory.js`: product lookup, sellable-stock checks, reservation, release, and inventory summary.
- `lib/invoice.js`: invoice figure calculation and HTML rendering.
- `lib/ledger.js`: customer lookup, Khata debit reversal/charging, and settlement recording.
- `lib/orders.js`: order creation, lookup, cancellation, and filtering.
- `lib/pricing.js`: subtotal, coupon discount, and GST total calculation.
- `lib/reports.js`: dashboard and GST-reconciliation calculation.
- `lib/store.js`: JSON database read, write, structure setup, and audit logging.
- `lib/tax.js`: GST-rate lookup and CGST/SGST split calculation.

## Commands

- Start the app: `npm start`
- Run tests: `node --test`

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Cannot sell the last sellable unit in stock, and cancelling an order never restores stock.

Allowed files: `lib/inventory.js`, and `lib/orders.js` (cancel only).
