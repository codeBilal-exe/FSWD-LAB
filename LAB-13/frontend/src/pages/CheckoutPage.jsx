import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useStore } from "../context/StoreContext.jsx";
import { formatCurrency } from "../utils/format.js";

export default function CheckoutPage() {
  const { cart, cartLoading, token, user, refreshCart, refreshProducts } = useStore();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      const shippingAddress = Object.fromEntries(
        ["firstName", "lastName", "phone", "addressLine1", "addressLine2", "city", "region", "postalCode", "country"]
          .map((field) => [field, String(form.get(field) || "").trim()]),
      );
      const order = await apiRequest("/orders", { method: "POST", token, body: { shippingAddress } });
      await Promise.all([refreshCart(), refreshProducts()]);
      navigate(`/account/orders/${order.id}`, { state: { placed: true } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  if (cartLoading) return <main className="route-loading">Loading your bag...</main>;
  if (!cart.length) return <main className="content-page checkout-empty"><p className="eyebrow">YOUR SELECTION</p><h1>Your bag is empty.</h1><p>Add products before checking out.</p><Link className="dark-button button-link" to="/#shop">Continue shopping</Link></main>;

  return (
    <main className="checkout-page">
      <div className="checkout-topbar"><Link className="brand" to="/">northstar<span>.</span></Link><Link className="checkout-back" to="/cart">&larr; Return to bag</Link></div>
      <div className="checkout-progress" aria-label="Checkout progress"><span className="complete">1 &nbsp; Bag</span><span className="current">2 &nbsp; Review</span><span>3 &nbsp; Confirmation</span></div>
      <div className="checkout-layout">
        <section className="checkout-form-column">
          <p className="eyebrow">ALMOST THERE</p><h1>Review your order</h1>
          <p className="checkout-intro">Signed in as <strong>{user?.name}</strong> ({user?.email}). Your order will use the items saved in your account bag.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <form className="checkout-form" onSubmit={placeOrder}>
            <section className="checkout-contract"><h2>Delivery address</h2><p>Enter where you would like this order delivered.</p></section>
            <div className="shipping-address-form">
              <label className="checkout-field">First name<input name="firstName" autoComplete="given-name" minLength="1" required /></label>
              <label className="checkout-field">Last name<input name="lastName" autoComplete="family-name" minLength="1" required /></label>
              <label className="checkout-field">Phone number<input name="phone" type="tel" autoComplete="tel" minLength="7" required /></label>
              <label className="checkout-field address-wide">Address line 1<input name="addressLine1" autoComplete="address-line1" required /></label>
              <label className="checkout-field address-wide">Address line 2 (optional)<input name="addressLine2" autoComplete="address-line2" /></label>
              <label className="checkout-field">City<input name="city" autoComplete="address-level2" required /></label>
              <label className="checkout-field">State / region<input name="region" autoComplete="address-level1" required /></label>
              <label className="checkout-field">Postal code<input name="postalCode" autoComplete="postal-code" required /></label>
              <label className="checkout-field">Country<input name="country" autoComplete="country-name" defaultValue="Pakistan" required /></label>
            </div>
            <section className="checkout-contract cod-choice"><h2>Payment</h2><p><strong>Cash on delivery</strong> — pay the courier when your order arrives. No card details are collected.</p></section>
            <div className="checkout-form-actions"><Link className="checkout-back" to="/cart">&larr; Edit bag</Link><button className="checkout-submit" disabled={busy}>{busy ? "Placing order..." : "Place COD order"}<span>{formatCurrency(subtotal)}</span></button></div>
          </form>
        </section>
        <aside className="checkout-order"><p className="eyebrow">YOUR SELECTION</p><h2>Order summary <span>{cart.reduce((count, item) => count + item.quantity, 0)} items</span></h2><div className="checkout-order-items">{cart.map((item) => <div className="checkout-order-item" key={item.id}><div className="checkout-order-photo"><img src={item.image} alt="" /><span>{item.quantity}</span></div><div><strong>{item.name}</strong><small>{item.category}</small></div><b>{formatCurrency(item.price * item.quantity)}</b></div>)}</div><div className="checkout-totals"><p><span>Items subtotal</span><span>{formatCurrency(subtotal)}</span></p><p className="grand-total"><strong>Order total</strong><strong>{formatCurrency(subtotal)}</strong></p></div><p className="checkout-shipping-note">The order total is calculated again by the backend at checkout using the latest product prices and stock.</p></aside>
      </div>
    </main>
  );
}
