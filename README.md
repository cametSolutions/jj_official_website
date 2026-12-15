# JJ International Instruments

React and Vite storefront with an Express API and a SQLite database. The ordered instruments, quotes, bulk requests, enquiries and tracking updates share one request workflow. JJ confirms availability, pricing and delivery before payment.

## Run locally

Use Node.js 22.12 or newer. From the project root:

```powershell
npm install
npm --prefix backend ci
npm --prefix frontend ci
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` to port 4000. For production, build with `npm run build` and start with `npm run start:api`. Express serves the built site and API from the same origin. Run it behind TLS with `NODE_ENV=production`.

## Database and administration

SQLite defaults to `backend/data/store.sqlite`. Set `JJ_DATABASE` to an absolute path on a persistent volume for hosting. Back up the database using a SQLite-aware backup process. The API imports the supplied `backend/data/orders.json` by order number and leaves that file intact. The supplied file is empty. The project contains no export of accounts or orders from the live website.

Set `JJ_ADMIN_EMAIL` and `JJ_ADMIN_PASSWORD` before the first server start to provision the first administrator. Use a unique password of at least 16 characters. Remove the bootstrap password from the environment after provisioning. Sign in at `/account` and open `/admin`. The admin supports product and category editing, image references, inventory, order and enquiry updates, customer lookup, banners, client logos and approved testimonials. Inventory is an internal catalogue value. Quote requests do not reserve stock.

The eight individually listed instruments and twelve specialty entries use source information supplied in this project. All eight original catalogue PDFs remain available. Import additional products using their verified catalogue codes and assets. The original website's account and order tracking links remain available for legacy customers. Archive catalogue and content records in the admin to remove them from public display while retaining them in the database.

## Email

Order receipts and status updates are queued with the corresponding database change. To enable delivery, configure `RESEND_API_KEY` and `JJ_MAIL_FROM` with a verified sender. Set `JJ_ORDER_EMAIL` to receive staff alerts for incoming requests. Test delivery using the intended sender before going live.

## Before a production cutover

Obtain a production export or authorized integration for existing customer accounts, orders and additional SKUs. Verify imported totals, account access and historical tracking before replacing the live site. Use approved testimonials and confirm access to the published certificates and client logo files. Enable online payment only after JJ confirms its pricing, tax, shipping and payment-provider arrangements.

