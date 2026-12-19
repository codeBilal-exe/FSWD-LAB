import { formatCurrency } from "../utils/format.js";

export default function CheckoutPage({ cart, onBack, onPlaceOrder }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const addressFields = [
      "firstName", "lastName", "phone", "addressLine1", "addressLine2",
      "city", "region", "postalCode", "country",
    ];
    const shippingAddress = Object.fromEntries(
      addressFields.map((field) => [field, String(form.get(field) || "").trim()]),
    );
    onPlaceOrder({
      email: String(form.get("email") || "").trim(),
      name: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
      shippingAddress,
      paymentMethod: "cash_on_delivery",
      paymentStatus: "pending",
      status: "placed",
      items: cart,
      subtotal,
      total: subtotal,
    });
  }

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <button className="checkout-back" onClick={onBack}>&larr; Back to the shop</button>
        <section className="checkout-empty">
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>Your bag is empty.</h1>
          <p>Add something to your bag before checking out.</p>
          <button className="dark-button" onClick={onBack}>Continue shopping</button>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-topbar">
        <a className="brand" href="#top" onClick={(event) => { event.preventDefault(); onBack(); }}>northstar<span>.</span></a>
        <button className="checkout-back" onClick={onBack}>&larr; Return to shop</button>
      </div>
      <div className="checkout-progress" aria-label="Checkout progress">
        <span className="complete">1 &nbsp; Bag</span><span className="current">2 &nbsp; Delivery</span><span>3 &nbsp; Confirmation</span>
      </div>
      <div className="checkout-layout">
        <section className="checkout-form-column">
          <p className="eyebrow">ALMOST THERE</p>
          <h1>Checkout</h1>
          <p className="checkout-intro">Enter your contact and delivery details. Payment is collected when your order arrives.</p>
          <form className="checkout-form" onSubmit={handleSubmit}>
            <fieldset>
              <legend>Contact information</legend>
              <label className="checkout-field full">Email address<input type="email" name="email" autoComplete="email" required /></label>
            </fieldset>
            <fieldset>
              <legend>Shipping address</legend>
              <div className="checkout-fields">
                <label className="checkout-field">First name<input name="firstName" autoComplete="given-name" required /></label>
                <label className="checkout-field">Last name<input name="lastName" autoComplete="family-name" required /></label>
                <label className="checkout-field full">Phone number<input name="phone" type="tel" autoComplete="tel" minLength="7" required /></label>
                <label className="checkout-field full">Address line 1<input name="addressLine1" autoComplete="address-line1" required /></label>
                <label className="checkout-field full">Address line 2 <span>(optional)</span><input name="addressLine2" autoComplete="address-line2" /></label>
                <label className="checkout-field">City<input name="city" autoComplete="address-level2" required /></label>
                <label className="checkout-field">State / region<input name="region" autoComplete="address-level1" required /></label>
                <label className="checkout-field">Postal code<input name="postalCode" autoComplete="postal-code" required /></label>
                <label className="checkout-field">Country<input name="country" autoComplete="country-name" defaultValue="Pakistan" required /></label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Payment</legend>
              <div className="payment-panel"><div className="payment-heading"><strong>Cash on delivery</strong><span>COD</span></div><p>Pay the courier when your order arrives. No card information is requested.</p></div>
            </fieldset>
            <div className="checkout-form-actions">
              <button type="button" className="checkout-back" onClick={onBack}>&larr; Return to shop</button>
              <button type="submit" className="checkout-submit">Place COD order <span>{formatCurrency(subtotal)}</span></button>
            </div>
          </form>
        </section>
        <aside className="checkout-order">
          <p className="eyebrow">YOUR SELECTION</p>
          <h2>Order summary <span>{cart.reduce((count, item) => count + item.quantity, 0)} items</span></h2>
          <div className="checkout-order-items">{cart.map((item) => <div className="checkout-order-item" key={item.id}><div className="checkout-order-photo"><img src={item.image} alt="" /><span>{item.quantity}</span></div><div><strong>{item.name}</strong><small>{item.category}</small></div><b>{formatCurrency(item.price * item.quantity)}</b></div>)}</div>
          <div className="checkout-totals"><p><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></p><p><span>Delivery</span><span>Free</span></p><p className="grand-total"><strong>Cash due on delivery</strong><strong>{formatCurrency(subtotal)}</strong></p></div>
          <p className="checkout-shipping-note">This Lab 11 storefront keeps checkout in browser state; the integrated backend checkout is added in Lab 12.</p>
        </aside>
      </div>
    </main>
  );
}
