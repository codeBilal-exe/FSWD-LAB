# Lab 11 — React E-commerce Store

A small Northstar storefront built with React components and `useState`.

## Run the app

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create a production build.

## React concepts in this lab

- `StoreApp` owns the product filters, search text, sort choice, shopping bag and toast message with `useState`.
- `Header`, `ProductCard` and `CartDrawer` are reusable components that receive data and event handlers through props.
- `useMemo` derives the visible products from the active category, search and sort settings.
- Adding an item, changing its quantity and removing it update React state. The bag is saved in browser `localStorage` and restored on reload.
- The category buttons, search box, sorting menu and shopping bag drawer are interactive.
- Checkout collects contact and shipping details, offers standard or express delivery, calculates tax and shipping from the cart, validates the demo card fields, and displays an order confirmation. It does not process or store payment details.

## Project structure

```text
src/
├── assets/
│   ├── northstar-mark.svg
│   └── products/       local product and hero photos
├── components/
│   ├── AnnouncementBar.jsx
│   ├── CartDrawer.jsx
│   ├── Header.jsx
│   ├── HeroSection.jsx
│   ├── ProductCard.jsx
│   ├── ShopToolbar.jsx
│   └── Toast.jsx
├── data/products.js
├── utils/format.js
├── StoreApp.jsx
├── main.jsx
└── styles.css
public/
└── favicon.svg
```

Each component accepts its content and callbacks through props, so it can be reused independently. `StoreApp` coordinates the shared cart and catalogue state.

Checkout is a front-end demonstration. It validates the form and displays a confirmation, but does not submit an order to a backend or process a payment.
