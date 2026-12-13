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
- Choose standard or express delivery. Shipping, tax, and the total update from the current bag.
- Validate the required checkout fields and show an order confirmation when the form is submitted.
- Use the Northstar favicon and brand mark included with the project.

Checkout is a front-end coursework demonstration. The form does not send an order to a server, process a payment, or save card details.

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
