# Lab 11 — React E-commerce Store

Northstar is a responsive React storefront built with reusable components and React state. It includes a searchable catalogue, a persistent shopping bag, checkout, and an order confirmation screen.

## Run the app

Install the project dependencies and start Vite:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create an optimized production build with:

```bash
npm run build
```

## Features

- Browse six products with local product photography.
- Filter by category, search by product details, and sort by price.
- Add products to the bag, adjust quantities, and remove items.
- Save the bag in browser `localStorage` and restore it on reload.
- Enter contact and shipping information at checkout.
- Enter a delivery address and phone number at checkout.
- Select cash on delivery; the demo does not request card details.
- Validate checkout fields and show a COD order confirmation with its delivery address.
- Use the Northstar favicon and brand mark included with the project.

Checkout is a front-end coursework demonstration. It creates an in-memory confirmation with delivery details and COD; it does not send the order to a server.

## React concepts

- `StoreApp` owns the catalogue filters, search, cart, page view, and notifications with `useState`.
- Reusable components receive data and event callbacks through props.
- `useMemo` derives the visible product list from the current search, category, and sort choice.
- The checkout form uses browser validation and `FormData`; cart totals are calculated from React state.

## Project structure

```text
ECOMMERCE_REACT/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   ├── northstar-mark.svg
│   │   └── products/
│   │       ├── camera.jpg
│   │       ├── headphones.jpg
│   │       ├── hero-home.jpg
│   │       ├── lamp.jpg
│   │       ├── sneakers.jpg
│   │       ├── tote.jpg
│   │       └── watch.jpg
│   ├── components/
│   │   ├── AnnouncementBar.jsx
│   │   ├── CartDrawer.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── Header.jsx
│   │   ├── HeroSection.jsx
│   │   ├── OrderConfirmation.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ShopToolbar.jsx
│   │   └── Toast.jsx
│   ├── data/products.js
│   ├── utils/format.js
│   ├── StoreApp.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
└── vite.config.js
```

Product photos are stored locally under `src/assets/products/` and bundled by Vite. The SVG favicon is served from `public/`.
