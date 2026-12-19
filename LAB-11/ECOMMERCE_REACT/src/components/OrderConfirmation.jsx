import { formatCurrency } from "../utils/format.js";

export default function OrderConfirmation({ order, onContinueShopping }) {
  if (!order) return null;

  return (
    <main className="confirmation-page">
      <div className="confirmation-mark" aria-hidden="true">
        &#10003;
      </div>
      <p className="eyebrow">ORDER RECEIVED</p>
      <h1>Thank you, {order.name.split(" ")[0]}.</h1>
      <p className="confirmation-copy">
        Your order is ready. A confirmation summary would be sent to{" "}
        <strong>{order.email}</strong>.
      </p>
      <section className="confirmation-card">
        <div className="confirmation-meta">
          <span>Order number</span>
          <strong>{order.number}</strong>
        </div>
        <div className="confirmation-meta">
          <span>Items</span>
          <strong>
            {order.items.reduce((count, item) => count + item.quantity, 0)}
          </strong>
        </div>
        <div className="confirmation-meta">
          <span>Total</span>
          <strong>{formatCurrency(order.total)}</strong>
        </div>
        <div className="confirmation-meta">
          <span>Payment</span>
          <strong>Cash on delivery</strong>
        </div>
        <div className="confirmation-meta">
          <span>Delivery address</span>
          <strong>{order.shippingAddress?.addressLine1}, {order.shippingAddress?.city}, {order.shippingAddress?.region} {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}</strong>
        </div>
        <p className="checkout-demo-note">
          Demo order placed. Pay {formatCurrency(order.total)} to the courier on delivery.
        </p>
      </section>
      <button className="dark-button" onClick={onContinueShopping}>
        Continue shopping
      </button>
    </main>
  );
}
