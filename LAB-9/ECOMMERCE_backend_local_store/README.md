# Lab 9: E-commerce API request pipeline

This NestJS backend carries the Lab 7 store's six sample products into Lab 9 and demonstrates the full HTTP request path. Data persists in `data/db.json`.

## Start the API

```bash
npm install
Copy-Item .env.example .env
# Set JWT_SECRET and ADMIN_PASSWORD in .env before using the API.
npm run start:dev
```

The API listens at `http://localhost:3002/api` by default, leaving Lab 7 on port 3000. Run npm commands from this folder so the database path resolves to `data/db.json`.

If no admin account exists, startup creates one using `ADMIN_EMAIL` and `ADMIN_PASSWORD`. For local development only, the fallback login is `admin@frostline.local` / `Admin123!`; set both environment values before using the app beyond a local lab.

## Request pipeline

```text
Request
  -> RequestIdMiddleware (adds X-Request-Id)
  -> JwtAuthGuard (checks Bearer token; skips @Public routes)
  -> RolesGuard (checks @Roles metadata)
  -> ResponseTimeInterceptor (sets X-Response-Time-Ms)
  -> ValidationPipe (transforms DTOs, rejects unknown/invalid fields)
  -> Controller -> StoreService -> data/db.json
  -> ResponseTimeInterceptor (logs completed request)
  -> ApiExceptionFilter (formats uncaught errors)
```

## Access rules

| Role | Access |
| --- | --- |
| Public | Product and review reads; register and login |
| Customer | Own cart, checkout, own order history, submit reviews |
| Admin | Create/update/delete products; list customers; view every order; manage fulfillment |

Registering always creates a customer. Admin role is assigned only to the configured startup admin, never from a public request body. Customers can only access their own cart and orders because their IDs come from the verified token.

Checkout requires a delivery address and records `paymentMethod: cash_on_delivery` with `paymentStatus: pending`. Admins advance orders from placed to processing, shipped, and delivered; cancellation is allowed before shipping and returns the reserved quantities to stock. Delivered COD orders are marked paid.

## Routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Signed-in user |
| GET | `/products`, `/products/:id` | Public |
| POST | `/products` | Admin |
| PATCH, DELETE | `/products/:id` | Admin |
| GET | `/reviews`, `/products/:id/reviews` | Public |
| POST | `/reviews` | Customer |
| GET | `/customers` | Admin |
| GET | `/cart/me` | Customer |
| POST | `/cart/me/items` | Customer |
| PATCH, DELETE | `/cart/me/items/:productId` | Customer |
| POST | `/orders` | Customer checkout from cart; requires a shipping address and records cash on delivery |
| GET | `/orders`, `/orders/:id` | Customer's own orders or all for admin |
| PATCH | `/orders/:id/status` | Admin advances fulfillment or cancels and restocks an order |

For protected routes send `Authorization: Bearer <accessToken>`. Example customer registration body:

```json
{ "name": "Sam Customer", "email": "sam@example.com", "password": "customer123" }
```

Example product body (admin only):

```json
{ "name": "Desk Lamp", "category": "Home", "description": "Warm task lighting", "price": 35, "stock": 10 }
```

Errors return a consistent JSON shape with `statusCode`, `message`, `path`, `timestamp`, and `requestId`. Successful response bodies retain the store data shape, so the API stays straightforward to consume.
