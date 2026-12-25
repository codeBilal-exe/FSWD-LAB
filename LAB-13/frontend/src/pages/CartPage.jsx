import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useStore } from "../context/StoreContext.jsx";
import { formatCurrency } from "../utils/format.js";

export default function CartPage() {
  const { cart, cartLoading, setCartQuantity, removeCartItem } = useStore();
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function change(id, quantity) {
    setError("");
    try { await setCartQuantity(id, quantity); } catch (requestError) { setError(requestError.message); }
  }

  async function remove(id) {
    setError("");
    try { await removeCartItem(id); } catch (requestError) { setError(requestError.message); }
  }

  return (
    <main className="content-page cart-page">
      <p className="eyebrow">YOUR SELECTION</p>
      <h1>Your bag</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {cartLoading ? <p className="muted-copy">Loading your saved bag...</p> : cart.length === 0 ? (
        <section className="checkout-empty"><h2>Your bag is empty.</h2><p>Browse the catalogue and add something considered.</p><Link className="dark-button button-link" to="/#shop">Continue shopping</Link></section>
      ) : (
        <div className="cart-page-layout">
          <section className="cart-page-lines">
            {cart.map((item) => <article className="cart-page-line" key={item.id}>
              <Link to={`/products/${item.id}`}><img src={item.image} alt={item.name} /></Link>
              <div className="line-details"><h2><Link to={`/products/${item.id}`}>{item.name}</Link></h2><p>{item.category} &middot; {formatCurrency(item.price)}</p><div className="quantity-control"><button aria-label={`Decrease ${item.name}`} onClick={() => change(item.id, item.quantity - 1)}>&minus;</button><span>{item.quantity}</span><button aria-label={`Increase ${item.name}`} disabled={item.quantity >= item.stock} onClick={() => change(item.id, item.quantity + 1)}>+</button></div></div>
              <div className="line-end"><strong>{formatCurrency(item.price * item.quantity)}</strong><button className="remove-button" onClick={() => remove(item.id)}>Remove</button></div>
            </article>)}
          </section>
          <aside className="cart-page-summary"><p className="eyebrow">ORDER SUMMARY</p><p><span>Items</span><strong>{cart.reduce((sum, item) => sum + item.quantity, 0)}</strong></p><p className="grand-total"><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></p><small>Shipping and taxes are not added by this checkout API.</small><button className="dark-button" onClick={() => navigate("/checkout")}>Continue to checkout <span>&rarr;</span></button></aside>
        </div>
      )}
    </main>
  );
}
