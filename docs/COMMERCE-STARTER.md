# Optional local commerce starter / نمونه فروشگاه محلی

An independently written synthetic demonstration for ARX Studio, not a commercial
backend. No private project source, assets, client data, credentials, payment
SDK, external calls, personal information, shipping or authentication are copied
or implemented. The static gallery works independently and production deployment
does not include this local HTTP service.

## Run (Node >=22.13 with built-in node:sqlite)

```sh
node server/commerce-demo.mjs
# optional: ARX_COMMERCE_PORT=3035 node server/commerce-demo.mjs
node --test tests/commerce-demo.test.mjs
```

The process binds only to `127.0.0.1:3035` by default. Three fictional products
and integer USD cents are seeded into memory. Restarting resets all inventory
and receipts. No actual checkout or payment occurs. The API rejects extra
fields, including contact information and client-supplied prices.
Do not expose this service through a proxy, DNS mapping, Vercel route or public
network. No CORS headers are set. The demo has no authentication, and receipts
are available to anyone with local API access and their synthetic random ID.

## Local API

| Path | Method | Demonstration |
|---|---|---|
| `/api/commerce/products` | GET | Fictional catalog, stock and integer cents |
| `/api/commerce/quote` | POST | Server-calculated price snapshot; does not reserve/decrement stock |
| `/api/commerce/orders` | POST | Synthetic stock decrement and receipt, one SQLite transaction; requires an idempotency key |
| `/api/commerce/receipts/:id` | GET | Read-only synthetic receipt |

```sh
curl http://127.0.0.1:3035/api/commerce/products
curl -H 'Content-Type: application/json' \
  --data '{"items":[{"sku":"demo-grid-kit","quantity":2}]}' \
  http://127.0.0.1:3035/api/commerce/quote
curl -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: example_demo_order_01' \
  --data '{"items":[{"sku":"demo-grid-kit","quantity":2}]}' \
  http://127.0.0.1:3035/api/commerce/orders
# Paste the generated synthetic receipt ID into a GET /receipts/:id.
```

A first accepted order returns HTTP 201; the same key and normalized cart
return the original receipt (HTTP 200, `replayed:true`); differing input
with the same key returns HTTP 409. A quote is advisory, not a reservation:
order creation rechecks server prices and available stock. Insufficient
stock returns HTTP 409; unknown SKU returns 404. All money remains integer
cents, no floating-point calculations. The key accepts 16–80 ASCII letters,
digits, underscores or hyphens. Requests accept at most 12 distinct SKUs,
1–10 units each, and at most 8192 JSON bytes. Application rate limit defaults
to 120 requests per minute for the loopback instance. External Origin or Host
is denied, forwarded IP headers are ignored. These are demo guardrails,
not production authorization or distributed abuse protection.

## Optional integration

`openCommerceDemoDatabase()` and `createCommerceDemoHandler({db})` are
exported so the ARX Studio local server can explicitly mount the prefix on
the same origin, without changing the static site or granting network access.
The factory's handler still applies loopback/source checks; call it only
on the existing loopback listener and explicitly manage database lifecycle.
Default `startCommerceDemo()` runs separately. No automatic integration,
remote deployment, payments, real orders or database management is implied.

For a real product, replace this adapter with an independently licensed
commerce backend and design scoped authentication, object authorization,
PII controls, encrypted persistence/backups, audited payment webhooks,
currency/tax/shipping and inventory reservations, concurrency tests,
monitoring and rate limiting before enabling checkout.

تمام داده‌ها و سفارش‌ها کاملاً فرضی هستند؛ صرفاً برای تست معماری کاتالوگ،
قیمت‌گذاری، کنترل موجودی و رسید محلی. اطلاعات مشتری، پرداخت، آدرس، ارسال و
اتصال سرویس بیرونی در این ماژول وجود ندارد. آن را روی اینترنت منتشر نکنید.
