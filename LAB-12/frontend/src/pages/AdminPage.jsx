import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useStore } from "../context/StoreContext.jsx";
import { formatCurrency } from "../utils/format.js";

export default function AdminPage({ section }) {
  const { token, products, refreshProducts } = useStore();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [orderBusyId, setOrderBusyId] = useState(null);

  const loadAdminData = useCallback(async () => {
    setError("");
    try {
      if (section === "overview" || section === "orders") {
        const rows = await apiRequest("/orders", { token });
        setOrders(Array.isArray(rows) ? rows : []);
      }
      if (section === "overview" || section === "customers") {
        const rows = await apiRequest("/customers", { token });
        setCustomers(Array.isArray(rows) ? rows : []);
      }
      if (section === "products") await refreshProducts();
    } catch (requestError) {
      setError(requestError.message);
    }
  }, [refreshProducts, section, token]);

  useEffect(() => { loadAdminData(); }, [loadAdminData]);

  async function createProduct(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const productForm = event.currentTarget;
    const form = new FormData(productForm);
    const body = {
      name: String(form.get("name") || "").trim(),
      category: String(form.get("category") || "").trim(),
      description: String(form.get("description") || "").trim(),
      imageUrl: String(form.get("imageUrl") || "").trim(),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
    };
    try {
      await apiRequest("/products", { method: "POST", token, body });
      productForm.reset();
      await refreshProducts();
      setNotice("Product created.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateProduct(event, id) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const body = {
      name: String(form.get("name") || "").trim(),
      category: String(form.get("category") || "").trim(),
      description: String(form.get("description") || "").trim(),
      imageUrl: String(form.get("imageUrl") || "").trim(),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
    };
    try {
      await apiRequest(`/products/${id}`, { method: "PATCH", token, body });
      await refreshProducts();
      setNotice(`Product #${id} updated.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product and its reviews?")) return;
    setError("");
    try {
      await apiRequest(`/products/${id}`, { method: "DELETE", token });
      await refreshProducts();
      setNotice(`Product #${id} deleted.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateOrderStatus(order, status) {
    if (status === "cancelled" && !window.confirm(`Cancel order #${order.id} and return its items to stock?`)) return;
    setError("");
    setNotice("");
    setOrderBusyId(order.id);
    try {
      const updated = await apiRequest(`/orders/${order.id}/status`, { method: "PATCH", token, body: { status } });
      setOrders((current) => current.map((entry) => entry.id === order.id ? updated : entry));
      setNotice(`Order #${order.id} marked ${status}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setOrderBusyId(null);
    }
  }

  function orderActions(order) {
    if (order.status === "placed") return <><button className="small-action" disabled={orderBusyId === order.id} onClick={() => updateOrderStatus(order, "processing")}>Process</button><button className="small-action danger-action" disabled={orderBusyId === order.id} onClick={() => updateOrderStatus(order, "cancelled")}>Cancel</button></>;
    if (order.status === "processing") return <><button className="small-action" disabled={orderBusyId === order.id} onClick={() => updateOrderStatus(order, "shipped")}>Mark shipped</button><button className="small-action danger-action" disabled={orderBusyId === order.id} onClick={() => updateOrderStatus(order, "cancelled")}>Cancel</button></>;
    if (order.status === "shipped") return <button className="small-action" disabled={orderBusyId === order.id} onClick={() => updateOrderStatus(order, "delivered")}>Mark delivered</button>;
    return <span className="muted-copy">No further action</span>;
  }

  return (
    <main className="content-page admin-page">
      <p className="eyebrow">NORTHSTAR CONTROL ROOM</p><h1>{section === "overview" ? "Store admin" : section[0].toUpperCase() + section.slice(1)}</h1>
      <nav className="admin-nav" aria-label="Admin sections"><Link to="/admin">Overview</Link><Link to="/admin/products">Products</Link><Link to="/admin/orders">Orders</Link><Link to="/admin/customers">Customers</Link></nav>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-notice" role="status">{notice}</p>}
      {section === "overview" && <div className="admin-stats"><Link to="/admin/products"><span>Products</span><strong>{products.length}</strong></Link><Link to="/admin/orders"><span>Orders</span><strong>{orders.length}</strong></Link><Link to="/admin/customers"><span>Customers</span><strong>{customers.length}</strong></Link></div>}
      {section === "products" && <>
        <section className="admin-panel">
          <h2>Add a product</h2>
          <form className="admin-product-form" onSubmit={createProduct}>
            <label className="checkout-field">Name<input name="name" minLength="2" required /></label>
            <label className="checkout-field">Category<input name="category" minLength="2" required /></label>
            <label className="checkout-field">Price<input name="price" type="number" min="0" step="0.01" required /></label>
            <label className="checkout-field">Stock<input name="stock" type="number" min="0" step="1" defaultValue="0" required /></label>
            <label className="checkout-field admin-description">Description<textarea name="description" rows="2" /></label>
            <label className="checkout-field admin-image-field">Product image URL<input name="imageUrl" type="url" placeholder="https://…" required /></label>
            <button className="dark-button" disabled={busy}>{busy ? "Saving..." : "Create product"}</button>
          </form>
        </section>
        <section className="admin-panel">
          <h2>Catalogue <span className="muted-copy">{products.length} items</span></h2>
          <div className="admin-product-list">
            {products.map((product) => (
              <form className="admin-product-row" key={product.id} onSubmit={(event) => updateProduct(event, product.id)}>
                <label>Name<input name="name" aria-label={`${product.name} name`} minLength="2" defaultValue={product.name} required /></label>
                <label>Category<input name="category" aria-label={`${product.name} category`} minLength="2" defaultValue={product.category} required /></label>
                <label>Description<textarea name="description" aria-label={`${product.name} description`} rows="2" defaultValue={product.description} /></label>
                <label>Image URL<input name="imageUrl" aria-label={`${product.name} image URL`} type="url" defaultValue={product.imageUrl || ""} required /></label>
                <label>Price<input name="price" aria-label={`${product.name} price`} type="number" min="0" step="0.01" defaultValue={product.price} required /></label>
                <label>Stock<input name="stock" aria-label={`${product.name} stock`} type="number" min="0" step="1" defaultValue={product.stock} required /></label>
                <button className="small-action">Save</button>
                <button className="small-action danger-action" type="button" onClick={() => deleteProduct(product.id)}>Delete</button>
              </form>
            ))}
          </div>
        </section>
      </>}
      {section === "orders" && <section className="admin-panel"><h2>All orders</h2>{orders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer / delivery</th><th>Status / COD</th><th>Contents</th><th>Total</th><th>Fulfillment</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td>#{order.id}<br /><small>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}</small></td><td>{order.customerId}<br /><small>{order.shippingAddress ? `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}, ${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}, ${order.shippingAddress.region} ${order.shippingAddress.postalCode}, ${order.shippingAddress.country} · ${order.shippingAddress.phone}` : "No delivery address on older order"}</small></td><td>{order.status}<br /><small>Cash on delivery · {order.paymentStatus || "pending"}</small></td><td>{order.items?.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</td><td>{formatCurrency(Number(order.total))}</td><td><div className="order-admin-actions">{orderActions(order)}</div></td></tr>)}</tbody></table></div> : <p className="muted-copy">No orders have been placed.</p>}</section>}
      {section === "customers" && <section className="admin-panel"><h2>Customers</h2>{customers.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Joined</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td>{customer.name}</td><td>{customer.email}</td><td>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "—"}</td></tr>)}</tbody></table></div> : <p className="muted-copy">No customer accounts have been created.</p>}</section>}
    </main>
  );
}
