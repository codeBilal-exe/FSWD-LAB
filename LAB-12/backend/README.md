# Lab 12 Backend: PostgreSQL E-commerce API

## Description

Lab 12 reuses the PostgreSQL-backed NestJS API developed for Lab 10 and pairs it with the React storefront in `../frontend`. It uses TypeORM entities and migrations to create and manage the database schema, with separate modules for users, authentication, customers, products, reviews, carts, and orders.

The project demonstrates relational data modeling, foreign keys, transactions, stock validation, role-based authorization, password hashing, JWT authentication, and automated API testing with Postman.

## Features

- NestJS REST API with a `/api` route prefix
- PostgreSQL storage through TypeORM
- Database migrations and idempotent catalogue seeding
- Modular feature architecture
- JWT authentication and role-based authorization
- Customer registration and administrator accounts
- Product and review management
- Customer cart operations
- Transactional checkout with stock locking
- Customer order history and administrator order access
- Request IDs, response timing, validation, and formatted errors
- Postman collection and local environment

## Prerequisites

- Node.js 18 or newer
- npm
- PostgreSQL 12 or newer
- PostgreSQL credentials for a local or remote server

## Installation

Open a terminal in the Lab 12 backend folder and run:

```bash
npm install
npm run setup:env
```

`setup:env` prompts for the database name, PostgreSQL password, and administrator password when creating a new `.env`. Password input is hidden. It generates a new random JWT secret automatically and uses `241914_Ecommerce` as the database name if you press Enter. On later runs it leaves complete settings unchanged and prompts only for values that still contain the sample placeholders.

## PostgreSQL Configuration

PostgreSQL must be running before the API or database scripts are used.

The setup script fills in the database name, database password, administrator password, and JWT secret. It keeps the other settings from `.env.example`, including `DB_PORT=5432` and the default administrator email. A generated configuration has this shape:

```dotenv
PORT=3002
DB_HOST=localhost
DB_PORT=5432
DB_NAME=<your database name>
DB_USER=postgres
DB_PASSWORD=<your PostgreSQL password>
DB_SSL=false
JWT_SECRET=<generated automatically>
JWT_EXPIRES_IN_SECONDS=3600
ADMIN_EMAIL=admin@frostline.local
ADMIN_PASSWORD=<your administrator password>
```

Never commit `.env` or real database credentials. `DB_PASSWORD` is required by the database scripts.

## Database Setup

Run the database commands in this order:

```bash
npm run db:migrate
npm run db:check
npm run db:seed
```

- `db:check` verifies connectivity and reports the current database and user.
- `db:migrate` creates the database if necessary and creates the required tables.
- `db:seed` inserts any missing catalogue products and repairs missing image URLs. It does not create demo customers, reviews, carts, or orders.

On a new database, startup migrations add one test product with its image URL stored in PostgreSQL. Existing databases retain their products and orders. Checkout addresses and COD fields are added by migrations.

To create the database manually, run:

```sql
CREATE DATABASE "241914_Ecommerce";
```

TypeORM synchronization is disabled, so tables are not modified automatically by entity changes. Use migrations or the provided migration script for schema updates.

## Running the API

### Development mode

```bash
npm run start:dev
```

### Normal mode

```bash
npm start
```

### Production build

```bash
npm run build
```

The API base URL is:

```text
http://localhost:3002/api
```

Example public endpoint:

```text
http://localhost:3002/api/products
```

## Database Schema

The application uses these primary entities and tables:

- `users`: authentication accounts and assigned roles
- `customers`: customer profile records
- `products`: catalog products, image URLs, prices, and stock
- `reviews`: customer product reviews
- `carts`: cart products and quantities
- `orders`: customer checkout records, delivery address, fulfillment status, and COD payment status
- `order_items`: product snapshots captured during checkout

Related records use foreign keys and appropriate cascade or null behavior where defined by the schema.

## Project Structure

```text
src/
  main.ts                    Application bootstrap
  configure-app.ts           API prefix, CORS, validation, and global handlers
  app.module.ts              Feature module registration and middleware
  common/                    Roles, guards, middleware, interceptors, and filters
  database/                  TypeORM configuration, entities, and migrations
  users/                     Account and customer services
  auth/                      Registration, login, logout, JWTs, and passwords
  customers/                 Administrator customer listing
  products/                  Product CRUD operations
  reviews/                   Product reviews
  cart/                      Customer cart operations
  orders/                    Checkout and order history
scripts/                     Environment, database, seed, and Postman utilities
postman/                     Postman collection and environment
```

## Access Rules

| Role | Access |
| --- | --- |
| Public | Product and review reads, registration, and login |
| Customer | Own cart, checkout, own orders, and review creation |
| Admin | Product management, customer listing, and all order access |

## API Routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed-in user |
| POST | `/api/auth/logout` | Signed-in user |
| GET | `/api/products`, `/api/products/:id` | Public |
| POST, PATCH, DELETE | `/api/products`, `/api/products/:id` | Admin |
| GET | `/api/reviews`, `/api/products/:id/reviews` | Public |
| POST | `/api/reviews` | Customer |
| GET | `/api/customers` | Admin |
| GET, POST | `/api/cart/me`, `/api/cart/me/items` | Customer |
| PATCH, DELETE | `/api/cart/me/items/:productId` | Customer |
| POST | `/api/orders` | Customer; requires `shippingAddress`, records COD |
| GET | `/api/orders`, `/api/orders/:id` | Customer's own orders or all for admin |
| PATCH | `/api/orders/:id/status` | Admin; advance fulfillment or cancel and restock |

Send the access token with protected requests:

```text
Authorization: Bearer <accessToken>
```

## Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3002` | API port |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `241914_Ecommerce` | PostgreSQL database name |
| `DB_USER` | `postgres` | PostgreSQL user |
| `DB_PASSWORD` | empty | PostgreSQL password |
| `DB_SSL` | `false` | Enables SSL for PostgreSQL |
| `JWT_SECRET` | local fallback | Token signing secret |
| `JWT_EXPIRES_IN_SECONDS` | `3600` | Token lifetime |
| `ADMIN_EMAIL` | `admin@frostline.local` | Startup administrator email |
| `ADMIN_PASSWORD` | `Admin123!` | Startup administrator password |

## Postman

Import the collection and environment from the `postman/` folder:

- `Lab10-Ecommerce.postman_collection.json`
- `Lab10-Local.postman_environment.json`

Select **Lab 10 - Local**, start the API, and run the collection in order. The scripts store generated tokens and resource IDs in collection variables. Do not add those runtime values to the environment because an environment variable can override a collection variable.

If a fixed customer email is already registered, change `customerEmail` or remove that customer data before rerunning the complete collection.

Normalize the Postman export with:

```bash
npm run postman:normalize
```

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| PostgreSQL connection refused | Start PostgreSQL and verify `DB_HOST` and `DB_PORT` |
| Password authentication failed | Set the correct password for `DB_USER` in `DB_PASSWORD` |
| Database does not exist | Run `npm run db:migrate` |
| `DB_PASSWORD` missing | Set a real password in `.env` |
| `401 Unauthorized` | Log in again and send the Bearer token |
| `403 Forbidden` | The account does not have the required role |
| `409 Conflict` | Duplicate email or insufficient stock |
| Port already in use | Change `PORT` in `.env` or stop the process using port `3002` |
