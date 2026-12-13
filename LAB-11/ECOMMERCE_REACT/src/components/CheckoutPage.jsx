import { useState } from "react";
import { formatCurrency } from "../utils/format.js";

const freeShippingMinimum = 75;
const standardShipping = 6;
const expressShipping = 8;
const taxRate = 0.08;

export default function CheckoutPage({ cart, onBack, onPlaceOrder }) {
  const [delivery, setDelivery] = useState("standard");
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shipping =
    delivery === "express"
      ? expressShipping
      : subtotal >= freeShippingMinimum
        ? 0
        : standardShipping;
  const tax = subtotal * taxRate;
  const total = subtotal + shipping + tax;

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onPlaceOrder({
      email: formData.get("email"),
      name: `${formData.get("firstName")} ${formData.get("lastName")}`,
      items: cart,
      subtotal,
      shipping,
      tax,
      total,
    });
  }

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <button className="checkout-back" onClick={onBack}>
          &larr; Back to the shop
        </button>
        <section className="checkout-empty">
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>Your bag is empty.</h1>
          <p>Add something to your bag before checking out.</p>
          <button className="dark-button" onClick={onBack}>
            Continue shopping
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-topbar">
        <a
          className="brand"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            onBack();
          }}
        >
          northstar<span>.</span>
        </a>
        <button className="checkout-back" onClick={onBack}>
          &larr; Return to shop
        </button>
      </div>
      <div className="checkout-progress" aria-label="Checkout progress">
        <span className="complete">1 &nbsp; Bag</span>
        <span className="current">2 &nbsp; Information</span>
        <span>3 &nbsp; Confirmation</span>
      </div>
      <div className="checkout-layout">
        <section className="checkout-form-column">
          <p className="eyebrow">ALMOST THERE</p>
          <h1>Checkout</h1>
          <p className="checkout-intro">
            Let us know where to send your order.
          </p>
          <form className="checkout-form" onSubmit={handleSubmit}>
            <fieldset>
              <legend>Contact information</legend>
              <label className="checkout-field full">
                Email address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label className="checkout-check full">
                <input type="checkbox" name="updates" /> Email me occasional
                news and offers
              </label>
            </fieldset>
            <fieldset>
              <legend>Shipping address</legend>
              <div className="checkout-fields">
                <label className="checkout-field">
                  First name
                  <input name="firstName" autoComplete="given-name" required />
                </label>
                <label className="checkout-field">
                  Last name
                  <input name="lastName" autoComplete="family-name" required />
                </label>
                <label className="checkout-field full">
                  Address
                  <input
                    name="address"
                    autoComplete="street-address"
                    placeholder="Street and number"
                    required
                  />
                </label>
                <label className="checkout-field full">
                  Apartment, suite, etc. <span>(optional)</span>
                  <input name="address2" placeholder="Unit, floor, building" />
                </label>
                <label className="checkout-field">
                  City
                  <input name="city" autoComplete="address-level2" required />
                </label>
                <label className="checkout-field">
                  State / Region
                  <input name="region" autoComplete="address-level1" required />
                </label>
                <label className="checkout-field">
                  Postal code
                  <input name="postal" autoComplete="postal-code" required />
                </label>
                <label className="checkout-field">
                  Country
                  <select
                    name="country"
                    autoComplete="country-name"
                    defaultValue="Pakistan"
                  >
                    <option>Pakistan</option>
                    <option>United States</option>
                    <option>Canada</option>
                    <option>United Kingdom</option>
                  </select>
                </label>
                <label className="checkout-field full">
                  Phone <span>(for delivery updates)</span>
                  <input name="phone" type="tel" autoComplete="tel" />
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Delivery method</legend>
              <label
                className={`delivery-option ${delivery === "standard" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="delivery"
                  value="standard"
                  checked={delivery === "standard"}
                  onChange={() => setDelivery("standard")}
                />
                <span>
                  <strong>Standard delivery</strong>
                  <small>Arrives in 3–5 business days</small>
                </span>
                <b>
                  {subtotal >= freeShippingMinimum
                    ? "Free"
                    : formatCurrency(standardShipping)}
                </b>
              </label>
              <label
                className={`delivery-option ${delivery === "express" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="delivery"
                  value="express"
                  checked={delivery === "express"}
                  onChange={() => setDelivery("express")}
                />
                <span>
                  <strong>Express delivery</strong>
                  <small>Arrives in 1–2 business days</small>
                </span>
                <b>{formatCurrency(expressShipping)}</b>
              </label>
            </fieldset>
            <fieldset>
              <legend>Payment</legend>
              <div className="payment-panel">
                <div className="payment-heading">
                  <strong>Credit or debit card</strong>
                  <span>VISA &middot; MC &middot; AMEX</span>
                </div>
                <div className="checkout-fields">
                  <label className="checkout-field full">
                    Card number
                    <input
                      name="cardNumber"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="0000 0000 0000 0000"
                      pattern="[0-9 ]{12,23}"
                      title="Enter 12 to 19 digits"
                      required
                    />
                  </label>
                  <label className="checkout-field full">
                    Name on card
                    <input
                      name="cardName"
                      autoComplete="cc-name"
                      placeholder="Name as it appears on card"
                      required
                    />
                  </label>
                  <label className="checkout-field">
                    Expiration date
                    <input
                      name="expiry"
                      autoComplete="cc-exp"
                      placeholder="MM / YY"
                      pattern="(0[1-9]|1[0-2])\\s*/\\s*([0-9]{2}|[0-9]{4})"
                      title="Use MM / YY"
                      required
                    />
                  </label>
                  <label className="checkout-field">
                    Security code
                    <input
                      name="securityCode"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="CVC"
                      pattern="[0-9]{3,4}"
                      title="Enter 3 or 4 digits"
                      required
                    />
                  </label>
                </div>
              </div>
              <label className="checkout-check">
                <input type="checkbox" name="billingSame" defaultChecked />{" "}
                Billing address is the same as shipping address
              </label>
            </fieldset>
            <div className="checkout-form-actions">
              <button type="button" className="checkout-back" onClick={onBack}>
                &larr; Return to shop
              </button>
              <button type="submit" className="checkout-submit">
                Place order <span>{formatCurrency(total)}</span>
              </button>
            </div>
            <p className="checkout-demo-note">
              Demo checkout only. No payment details are stored and no payment
              is processed.
            </p>
          </form>
        </section>
        <aside className="checkout-order">
          <p className="eyebrow">YOUR SELECTION</p>
          <h2>
            Order summary{" "}
            <span>
              {cart.reduce((count, item) => count + item.quantity, 0)} items
            </span>
          </h2>
          <div className="checkout-order-items">
            {cart.map((item) => (
              <div className="checkout-order-item" key={item.id}>
                <div className="checkout-order-photo">
                  <img src={item.image} alt="" />
                  <span>{item.quantity}</span>
                </div>
                <div>
                  <strong>{item.name}</strong>
                  <small>{item.category}</small>
                </div>
                <b>{formatCurrency(item.price * item.quantity)}</b>
              </div>
            ))}
          </div>
          <div className="checkout-totals">
            <p>
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </p>
            <p>
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span>
            </p>
            <p>
              <span>Estimated tax (8%)</span>
              <span>{formatCurrency(tax)}</span>
            </p>
            <p className="grand-total">
              <strong>Total</strong>
              <strong>{formatCurrency(total)}</strong>
            </p>
          </div>
          <p className="checkout-shipping-note">
            {subtotal >= freeShippingMinimum
              ? "Your order qualifies for free standard shipping."
              : `Add ${formatCurrency(freeShippingMinimum - subtotal)} for free standard shipping.`}
          </p>
        </aside>
      </div>
    </main>
  );
}
