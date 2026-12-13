import { useMemo, useState } from "react";
import CartDrawer from "./components/CartDrawer.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import Header from "./components/Header.jsx";
import OrderConfirmation from "./components/OrderConfirmation.jsx";
import HeroSection from "./components/HeroSection.jsx";
import ProductCard from "./components/ProductCard.jsx";
import ShopToolbar from "./components/ShopToolbar.jsx";
import Toast from "./components/Toast.jsx";
import { categories, products } from "./data/products.js";
import northstarMark from "./assets/northstar-mark.svg";

function readSavedCart() {
  try {
    const storedCart = JSON.parse(
      localStorage.getItem("northstar-react-cart") || "[]",
    );
    if (!Array.isArray(storedCart)) return [];

    return storedCart.flatMap((item) => {
      const product = products.find((entry) => entry.id === item?.id);
      const quantity = Number(item?.quantity);
      return product && Number.isInteger(quantity) && quantity > 0
        ? [{ ...product, quantity }]
        : [];
    });
  } catch {
    return [];
  }
}

function StoreApp() {
  const [category, setCategory] = useState(categories[0]);
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState(readSavedCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [view, setView] = useState("store");
  const [placedOrder, setPlacedOrder] = useState(null);

  const filteredProducts = useMemo(() => {
    let visible = products.filter(
      (product) =>
        (category === categories[0] || product.category === category) &&
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
    if (sort === "low")
      visible = [...visible].sort((a, b) => a.price - b.price);
    if (sort === "high")
      visible = [...visible].sort((a, b) => b.price - a.price);
    return visible;
  }, [category, sort, query]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function saveCart(nextCart) {
    setCart(nextCart);
    try {
      localStorage.setItem("northstar-react-cart", JSON.stringify(nextCart));
    } catch {
      // The cart remains available for this visit if browser storage is disabled.
    }
  }

  function addToCart(product) {
    const existing = cart.find((item) => item.id === product.id);
    const nextCart = existing
      ? cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      : [...cart, { ...product, quantity: 1 }];
    saveCart(nextCart);
    setNotice(`${product.name} added to your bag`);
    window.setTimeout(() => setNotice(""), 2400);
  }

  function changeQuantity(id, amount) {
    saveCart(
      cart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function completeOrder(order) {
    setPlacedOrder({
      ...order,
      number: `NS-${Date.now().toString().slice(-8)}`,
    });
    saveCart([]);
    setView("confirmation");
  }

  if (view === "checkout") {
    return (
      <CheckoutPage
        cart={cart}
        onBack={() => setView("store")}
        onPlaceOrder={completeOrder}
      />
    );
  }

  if (view === "confirmation") {
    return (
      <OrderConfirmation
        order={placedOrder}
        onContinueShopping={() => setView("store")}
      />
    );
  }

  return (
    <div id="top">
      <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />
      <main>
        <HeroSection />
        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CURATED FOR YOU</p>
              <h2>Shop all</h2>
              <p>Useful objects. Thoughtfully chosen.</p>
            </div>
            <label className="sort-label">
              Sort by
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
          <ShopToolbar
            category={category}
            onCategoryChange={setCategory}
            query={query}
            onQueryChange={setQuery}
          />
          <div className="results-line">
            <span>
              {filteredProducts.length.toString().padStart(2, "0")} considered
              essentials
            </span>
            <span>FREE SHIPPING OVER $75</span>
          </div>
          {filteredProducts.length ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <span aria-hidden="true">&#10035;</span>
              <h3>Nothing on this shelf.</h3>
              <p>Try another search or browse all products.</p>
              <button
                className="dark-button"
                onClick={() => {
                  setCategory(categories[0]);
                  setQuery("");
                }}
              >
                Show all products
              </button>
            </div>
          )}
        </section>
        <section className="story-strip" id="story">
          <img
            className="story-mark-img"
            src={northstarMark}
            alt="Northstar star mark"
          />
          <div>
            <p className="eyebrow">A LITTLE LESS, A LITTLE BETTER</p>
            <h2>
              Everyday things deserve
              <br />a little more thought.
            </h2>
          </div>
          <p>
            We look for the details that make the ordinary feel considered:
            honest materials, useful design, and things that earn their place.
          </p>
        </section>
        <section className="review-strip" id="reviews">
          <span className="rating">★★★★★</span>
          <p>
            &ldquo;The kind of things you reach for every day, and smile when
            you do.&rdquo;
          </p>
          <span>&mdash; A note from the Northstar community</span>
        </section>
      </main>
      <footer>
        <a className="brand" href="#top">
          northstar<span>.</span>
        </a>
        <span>
          Good things for everyday life &middot; &copy; 2026 Northstar
        </span>
        <a href="#shop">Back to top &uarr;</a>
      </footer>
      <Toast message={notice} onDismiss={() => setNotice("")} />
      {cartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={changeQuantity}
          onRemove={(id) => saveCart(cart.filter((item) => item.id !== id))}
          onProceed={() => {
            setCartOpen(false);
            setView("checkout");
          }}
        />
      )}
    </div>
  );
}

export default StoreApp;
