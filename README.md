# GAHNA — Backend API

REST API for the GAHNA jewellery store. Node.js + Express 5 + MongoDB (Mongoose).
The customer website lives in the separate [jwellary_website](https://github.com/priyakashinagar/jwellary_website) repo.

## Run locally

```bash
npm install
npm run dev     # http://localhost:5000 (restarts on file changes)
npm start       # production
npm run seed    # reload the starter catalogue
```

## Environment

Copy `.env.example` to `.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB / Atlas connection string. Empty = built-in local MongoDB in `.mongo-data/` (development only; first run downloads ~600 MB once) |
| `FRONTEND_ORIGIN` | Frontend URL(s) allowed by CORS, comma-separated |

Run only one instance at a time when using the built-in MongoDB.
An empty database is seeded automatically with categories, 22 products, banners, settings and reviews
(`src/seed/catalog.js`).

## API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/products` | `category, subcategory, type, material, occasion, purity, minPrice, maxPrice, inStock, discount, q, ids, sort, page, limit` → `{ items, total, page, pages }` |
| GET | `/api/products/filters` | filter options with counts |
| GET | `/api/products/featured` · `bestsellers` · `new-arrivals` · `trending` · `search` | homepage rails & search suggestions |
| GET | `/api/products/:id` · `/:id/recommendations` | by slug or id; related + frequently bought together |
| GET | `/api/categories` · `/api/categories/:id` | category tree with product counts |
| GET | `/api/banners?placement=hero\|collection\|offer` | active banners |
| GET | `/api/settings` | public website settings |
| GET | `/api/reviews?featured=1` · `/api/reviews/:productId` | approved reviews + rating summary |
| GET | `/api/shipping/check/:pincode` | delivery estimate & COD availability |
| POST | `/api/contact` · `/api/newsletter` | enquiries and subscribers |

**Planned next:** auth, addresses, cart, wishlist, coupons, orders (customer flow), Razorpay payments with
signature + webhook verification, and review submission. The frontend's `src/services/` documents the
request and response shapes it expects.
