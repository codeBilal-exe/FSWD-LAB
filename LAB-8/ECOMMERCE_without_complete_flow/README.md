# Lab 8: NestJS E-commerce API

A small REST API for the Lab 7 storefront. It uses NestJS controllers and a service, and stores data in `data/db.json` so the setup stays easy to inspect.

## Run

```bash
npm install
npm run start:dev
```

The API starts at `http://localhost:3001/api`. Set `PORT` to use a different port. The Lab 7 storefront currently uses port 3000, so keeping these ports separate lets both run at the same time.

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/products` | List products |
| GET | `/products/:id` | Get one product |
| POST | `/products` | Add a product |
| PUT, PATCH | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |
| GET, POST | `/customers`, `/reviews`, `/orders` | List or create records |
| GET, PUT, PATCH, DELETE | `/:resource/:id` | Read, update, or delete a record |
| GET, POST, DELETE | `/cart/:customerId` | Read, add to, or clear a cart |
| PATCH, DELETE | `/cart/:customerId/:productId` | Update or remove a cart item |

Use JSON request bodies. For example, add a product with `{"name":"Desk Lamp","category":"Home","price":35,"stock":10}`. Order records require `customerId`, `items`, `total`, and a `shippingAddress` containing first/last name, phone, address, city, region, postal code, and country. Orders are created with `status: placed`, `paymentMethod: cash_on_delivery`, and `paymentStatus: pending`; no card fields are accepted. This first API lab keeps its generic CRUD routes, while the authenticated admin workflow is introduced in Lab 9.
