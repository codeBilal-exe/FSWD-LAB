# Lab 12 Frontend — Northstar

This React/Vite app keeps the Lab 11 Northstar storefront and connects it to the Lab 12 NestJS API.

The frontend has no product seed list or product image assets. It reads product details and image URLs from the API; product records and catalog setup belong to the backend and PostgreSQL.

## Run

```bash
npm install
npm run dev
```

By default, the app calls `http://localhost:3002/api`. Copy `.env.example` to `.env` to set `VITE_API_BASE_URL` for another backend URL. Start the backend and configure PostgreSQL by following `../README.md` first.

All frontend HTTP requests go through `src/api/client.js`, which uses Axios for JSON requests, bearer-token authentication, and API error handling.

## Routes

- `/` public catalogue, search, category filter, sorting, and reviews
- `/products/:id` public product detail and reviews; signed-in customers can post reviews
- `/login` and `/register` customer and administrator authentication
- `/cart` signed-in customer cart backed by the API
- `/checkout` transactional backend checkout
- `/account/orders` and `/account/orders/:orderId` customer order history/details
- `/admin`, `/admin/products`, `/admin/orders`, and `/admin/customers` administrator pages

The admin products page supports adding and editing a product image URL along with its catalogue details.

The bearer token is kept in browser `localStorage`. The API enforces customer/admin permissions on protected routes. Checkout collects the delivery address and places cash-on-delivery orders. Admins can advance or cancel orders from `/admin/orders`.
