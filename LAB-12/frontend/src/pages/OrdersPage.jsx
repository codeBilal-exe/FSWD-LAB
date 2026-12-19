import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useStore } from "../context/StoreContext.jsx";
import { formatCurrency } from "../utils/format.js";

function dateLabel(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function OrdersPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { token } = useStore();
  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const request = orderId ? apiRequest(`/orders/${orderId}`, { token }) : apiRequest("/orders", { token });
    request.then((result) => {
      if (!active) return;
      if (orderId) setOrder(result);
      else setOrders(Array.isArray(result) ? result : []);
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [orderId, token]);

  if (loading) return <main className="route-loading">Loading your orders...</main>;
  if (error) return <main className="content-page"><p className="form-error">{error}</p><Link className="text-link" to="/account/orders">Back to orders</Link></main>;

  if (orderId && order) return (
    <main className="content-page order-detail-page">
      <div className="confirmation-mark" aria-hidden="true">&#10003;</div>
      <p className="eyebrow">{location.state?.placed ? "ORDER RECEIVED" : "ORDER DETAILS"}</p>
      <h1>{location.state?.placed ? "Thank you for your order." : `Order #${order.id}`}</h1>
      <p className="muted-copy">Placed {dateLabel(order.createdAt)} &middot; Status: {order.status}</p>
      <section className="order-delivery-card">
        <h2>Delivery details</h2>
        <p>{order.shippingAddress ? <>{order.shippingAddress.firstName} {order.shippingAddress.lastName}<br />{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ""}<br />{order.shippingAddress.city}, {order.shippingAddress.region} {order.shippingAddress.postalCode}<br />{order.shippingAddress.country}<br />{order.shippingAddress.phone}</> : "No delivery address was saved for this older order."}</p>
        <p><strong>Payment:</strong> Cash on delivery · {order.paymentStatus || "pending"}</p>
      </section>
      <section className="order-card">
        {order.items?.map((item, index) => <div className="order-item-row" key={`${item.productId}-${index}`}><span>{item.name} <small>&times; {item.quantity}</small></span><strong>{formatCurrency(Number(item.price) * item.quantity)}</strong></div>)}
        <div className="order-total-row"><span>Total</span><strong>{formatCurrency(Number(order.total))}</strong></div>
      </section>
      <Link className="dark-button button-link" to="/account/orders">View all orders</Link>
    </main>
  );

  return (
    <main className="content-page orders-page">
      <p className="eyebrow">YOUR NORTHSTAR ACCOUNT</p><h1>Your orders</h1>
      {orders.length ? <div className="orders-list">{orders.map((entry) => <Link className="order-list-card" key={entry.id} to={`/account/orders/${entry.id}`}><span><strong>Order #{entry.id}</strong><small>{dateLabel(entry.createdAt)} &middot; {entry.status}</small></span><strong>{formatCurrency(Number(entry.total))}</strong><span aria-hidden="true">&rarr;</span></Link>)}</div> : <section className="checkout-empty"><h2>No orders yet.</h2><p>Your completed orders will appear here.</p><Link className="dark-button button-link" to="/#shop">Browse the shop</Link></section>}
    </main>
  );
}
