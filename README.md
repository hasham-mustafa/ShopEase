
# ShopEase - Full-Stack E-Commerce Application



## Overview

ShopEase is a full-stack online store built with PostgreSQL, Express, React, and Node.js. Customers can browse and filter a product catalogue, manage a server-synchronized cart, and place orders using a clearly labelled mock-payment flow. Administrators can manage products and categories and manage administrator accounts.

The customer catalogue uses responsive product cards. The admin dashboard includes an inventory table.

## Technology

- Database: PostgreSQL
- Backend: Node.js, Express 5, Sequelize
- Frontend: React 19, Vite, React Router
- State: Redux Toolkit and React Redux
- HTTP: Axios with a JWT request interceptor
- Validation: Oxlint for the client

## Project layout

```text
client/
  src/
    components/       Shared navigation, footer, and route guards
    pages/            Home, About, Products, auth, cart, orders, dashboard
    redux/            Auth, cart, counter, and product slices; store
    services/         Axios API client and formatting helpers
    App.jsx           Client routes and session/cart initialization
server/
  config/             Sequelize/PostgreSQL connection
  controllers/        Authentication, product, category, cart, and order logic
  database/           Database setup and SQL migration
  middleware/         JWT authentication and admin authorization
  models/             Sequelize entities and associations
  routes/             Express API routes
  app.js              Express application and startup
README.md             Project setup and usage
ShopEase_Project_Documentation.docx
                      Project explanation, page screenshots, and source appendix
```

## Features

### Customer experience

- Browse products and view full descriptions on the product cards.
- Search by product name; filter by category; sort and paginate results.
- Register and sign in with a customer account.
- Add products to a JWT-owned cart, update quantities, and remove items.
- Enter delivery details and place an order using mock payment only.
- View order history and an order confirmation with delivery information.

### Administration

- The dashboard is restricted to authenticated administrators.
- Create, edit, and delete products; manage categories.
- Create administrator accounts and delete other administrators.
- An administrator cannot delete their own account. An account with order history cannot be deleted, preserving order ownership.

### Security and order integrity

- Public registration always creates a customer; clients cannot choose their role.
- Passwords are hashed by the backend. JWT secrets remain server-side.
- Cart ownership and order access are determined from the authenticated JWT, not a client-supplied user ID.
- The backend calculates order totals from database prices and checks stock during checkout.
- The payment method is `mock`. No real payment gateway or card data is used.

## Requirements

- Node.js and npm versions supported by the installed Vite release.
- PostgreSQL.
- Two terminals for running the API and Vite development server.

## Configuration

Create `server/.env` locally. Do not commit this file or share its secret values.

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=change-me
DB_NAME=shopease
DB_ADMIN_DATABASE=postgres
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
```

The frontend defaults to `http://localhost:5000/api`. If the backend runs elsewhere, create `client/.env` and set:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Only expose public API URLs in frontend environment variables. Never put database credentials or JWT secrets in `client/.env`.

## Installation and startup

### 1. Create and initialize the database

From the project root:

```powershell
cd server
npm install
npm run db:create
node database/syncDatabase.js
```

`npm run db:create` creates the database named by `DB_NAME`, using the administrative database in `DB_ADMIN_DATABASE`. `syncDatabase.js` creates the Sequelize tables. On backend startup, the application also applies the idempotent `database/addOrderDeliveryFields.sql` migration to an existing `orders` table.

### 2. Start the backend

In the `server` directory:

```powershell
npm run dev
```

The API listens on port `5000` by default, or the port configured by `PORT`.

### 3. Start the frontend

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

## First administrator

Public registration intentionally creates customer accounts only. To bootstrap the first administrator:

1. Register a normal account.
2. Set that account's role once in PostgreSQL, for example:

   ```sql
   UPDATE users
   SET role = 'admin'
   WHERE email = 'admin@example.com';
   ```

3. Sign out and sign in again so the new JWT contains the administrator role.

Afterward, an administrator can create additional administrators from the dashboard.

## Client routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Home and featured products |
| `/about` | Public | About ShopEase; lazy-loaded |
| `/products` | Public | Searchable product-card catalogue |
| `/login` | Public | Sign in |
| `/register` | Public | Create a customer account |
| `/dashboard` | Admin | Product, category, and admin-account management |
| `/cart` | Authenticated | Cart and delivery checkout |
| `/orders` | Authenticated | Order history |
| `/order-confirmation/:id` | Authenticated owner | Order confirmation/details |

`PrivateRoute` checks for both a token and a verified user. The dashboard uses the stricter `AdminRoute`.

## API reference

All endpoints are under `/api`. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register as a customer |
| `POST` | `/auth/login` | Public | Sign in |
| `GET` | `/auth/me` | Authenticated | Verify the current session |
| `GET` | `/auth/admins` | Admin | List administrator accounts |
| `POST` | `/auth/admins` | Admin | Create an administrator |
| `DELETE` | `/auth/admins/:id` | Admin | Delete another administrator, subject to ownership-history safeguards |
| `GET` | `/products` | Public | Search, filter, sort, and paginate products |
| `GET` | `/products/:id` | Public | Read one product |
| `POST` | `/products` | Admin | Create a product |
| `PUT` | `/products/:id` | Admin | Update a product |
| `DELETE` | `/products/:id` | Admin | Delete a product |
| `GET` | `/categories` | Public | List categories |
| `GET` | `/categories/:id` | Public | Read one category |
| `POST` | `/categories` | Admin | Create a category |
| `PUT` | `/categories/:id` | Admin | Update a category |
| `DELETE` | `/categories/:id` | Admin | Delete an empty category |
| `GET` | `/cart` | Authenticated | Read the current user's cart |
| `POST` | `/cart` | Authenticated | Add a product |
| `PUT` | `/cart/:id` | Authenticated owner | Change a cart-item quantity |
| `DELETE` | `/cart/clear` | Authenticated | Clear the current user's cart |
| `DELETE` | `/cart/:id` | Authenticated owner | Remove a cart item |
| `POST` | `/orders/checkout` | Authenticated | Place an order with mock payment |
| `GET` | `/orders` | Authenticated | List the current user's orders |
| `GET` | `/orders/:id` | Authenticated owner | Read order details |
| `GET` | `/orders/:id/confirmation` | Authenticated owner | Read order confirmation |

Product listing query parameters: `search`, `categoryId`, `page`, `limit`, `sortBy`, and `order`.

Checkout expects a `deliveryAddress` containing `fullName`, `phone`, `addressLine1`, `city`, `postalCode`, and `country`. `addressLine2` and `state` are optional. `paymentMethod` must be `mock`. Do not send a user ID or client-calculated total; the backend derives identity and prices from trusted sources.

## Verification

Run the client checks from `client`:

```powershell
npm run lint
npm run build
```

The backend package does not currently have an automated test suite configured.

## Implementation note

The customer product catalogue is intentionally card-based. The admin dashboard contains a native HTML inventory table. Although TanStack React Table is installed as a client dependency, it is not currently used by these views.

=======
# ShopEase
A full-stack e-commerce application built with the PERN stack (PostgreSQL, Express.js, React.js, and Node.js), featuring JWT authentication, role-based authorization, product management, shopping cart, and order processing.

