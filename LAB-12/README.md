# Lab 12 — Northstar E-commerce

Lab 12 combines the PostgreSQL NestJS API from Lab 10 with the Northstar React storefront from Lab 11. The frontend uses the backend's public catalogue and review endpoints, then sends signed-in customer and administrator actions with a bearer token.

## Requirements

- Node.js 20.19+ or 22.12+ and npm (the backend alone supports Node.js 18+)
- PostgreSQL 12 or newer

## Quick start on Windows

From the `LAB-12` folder, double-click `start-backend.bat` first. On the first run it installs backend dependencies and prompts for the database name, PostgreSQL password, and store admin password. Password input is hidden, and setup generates a new random JWT secret in `backend/.env`. The database name defaults to `241914_Ecommerce` if you press Enter. The launcher applies database migrations and checks the connection before starting NestJS. New databases get one test product; the configured admin account is created by the backend at startup.

After the API starts, double-click `start-frontend.bat`. It checks for a supported Node.js version, installs frontend dependencies if needed, creates `frontend/.env` with the default API URL, and starts Vite. Keep both terminal windows open while using the app.

## Start the backend

In a terminal, from `LAB-12/backend`:

```bash
npm install
npm run setup:env
```

The setup command prompts for the database name, PostgreSQL password, and administrator password. It generates the JWT secret automatically and keeps the administrator email from `.env.example`. Then run:

```bash
npm run db:migrate
npm run db:check
npm run db:seed       # optional idempotent catalogue repair
npm run start:dev
```

The API is available at `http://localhost:3002/api`. A new database gets one test product with its image URL stored in PostgreSQL. The optional `npm run db:seed` command adds that product only if it is missing.

## Start the frontend

In a second terminal, from `LAB-12/frontend`:

```bash
npm install
npm run dev
```

The frontend defaults to `http://localhost:3002/api`. To use another API address, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` before starting Vite.

## Pages and API access

| Frontend path | API access |
| --- | --- |
| `/` | Public `GET /products`, `GET /reviews` |
| `/products/:id` | Public `GET /products/:id`, `GET /products/:id/reviews`; customer review submission uses `POST /reviews` |
| `/login`, `/register` | Public `POST /auth/login`, `POST /auth/register` |
| `/cart` | Customer `GET /cart/me`, add/update/remove item endpoints |
| `/checkout` | Customer `POST /orders`; validates stock, saves delivery details and COD, creates the order, and clears the cart transactionally |
| `/account/orders` | Customer `GET /orders` and `GET /orders/:id` |
| `/admin/products` | Admin product `POST`, `PATCH`, and `DELETE` |
| `/admin/orders`, `/admin/customers` | Admin can view customers and orders and update order fulfillment with `PATCH /orders/:id/status` |

Products and reviews can be browsed without signing in. Cart, order, and review actions require a customer account. Product management, customer lists, and the all-orders view require the administrator account configured in `backend/.env`.

Checkout orders the signed-in customer's saved cart, validates and decrements stock, saves a delivery address, and records cash on delivery without collecting card details. Admins can move orders through processing, shipped, delivered, or cancelled states. Cancelling an order restores its items to stock; marking it delivered records COD as paid.

## Project layout

```text
LAB-12/
  backend/   NestJS API, PostgreSQL migrations, optional seed data, Postman collection
  frontend/  React/Vite Northstar storefront and routed account pages
```

The backend API reference and Postman files are in `backend/README.md` and `backend/postman/`.
