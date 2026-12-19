import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { normalizeProduct, useStore } from "../context/StoreContext.jsx";
import { formatCurrency } from "../utils/format.js";

export default function ProductPage() {
  const { productId } = useParams();
  const { user, token, addCartItem, refreshReviews } = useStore();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [productData, reviewData] = await Promise.all([
        apiRequest(`/products/${productId}`),
        apiRequest(`/products/${productId}/reviews`),
      ]);
      setProduct(normalizeProduct(productData));
      setReviews(Array.isArray(reviewData) ? reviewData : []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [productId]);

  async function add() {
    if (!user || user.role !== "customer") {
      setNotice("Sign in with a customer account to add this item to your bag.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await addCartItem(product.id);
      setNotice("Added to your bag.");
    } catch (requestError) {
      setNotice(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    setError("");
    const reviewForm = event.currentTarget;
    const form = new FormData(reviewForm);
    try {
      await apiRequest("/reviews", {
        method: "POST",
        token,
        body: { productId: Number(productId), rating: Number(form.get("rating")), comment: String(form.get("comment") || "").trim() },
      });
      await refreshReviews();
      await load();
      reviewForm.reset();
      setNotice("Thank you. Your review is live.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <main className="route-loading">Loading product...</main>;
  if (error && !product) return <main className="content-page"><p className="form-error">{error}</p><Link className="text-link" to="/">Return to the shop</Link></main>;
  if (!product) return null;

  return (
    <main className="product-page content-page">
      <p className="eyebrow"><Link to="/">SHOP</Link> / {product.category?.toUpperCase()}</p>
      <div className="product-detail">
        <div className="product-detail-image"><img src={product.image} alt={product.name} /></div>
        <section className="product-detail-copy">
          <span className="category-tag">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-detail-price">{formatCurrency(Number(product.price))}</p>
          <p>{product.description}</p>
          <p className="stock-note">{Number(product.stock) > 0 ? `${product.stock} in stock` : "Currently out of stock"}</p>
          <button className="dark-button" disabled={busy || Number(product.stock) <= 0} onClick={add}>{busy ? "Adding..." : "Add to bag"}</button>
          {notice && <p className="form-notice" role="status">{notice}</p>}
        </section>
      </div>
      <section className="product-reviews">
        <div className="section-heading"><div><p className="eyebrow">FROM THE COMMUNITY</p><h2>Customer notes</h2></div><span>{reviews.length} reviews</span></div>
        {reviews.length ? <div className="review-list">{reviews.map((review) => <article className="review-card" key={review.id}><span className="rating">{"★".repeat(Number(review.rating))}</span><p>{review.comment}</p><small>{review.customerName || "Northstar customer"}</small></article>)}</div> : <p className="muted-copy">No reviews yet. Be the first to leave a note.</p>}
        {user?.role === "customer" ? (
          <form className="review-form" onSubmit={submitReview}>
            <h3>Share your experience</h3>
            {error && <p className="form-error" role="alert">{error}</p>}
            <label className="checkout-field">Your rating<select name="rating" defaultValue="5"><option value="5">5 - Excellent</option><option value="4">4 - Great</option><option value="3">3 - Good</option><option value="2">2 - Fair</option><option value="1">1 - Poor</option></select></label>
            <label className="checkout-field">Your note<textarea name="comment" minLength="2" rows="4" required /></label>
            <button className="dark-button">Post review</button>
          </form>
        ) : <p className="muted-copy"><Link to="/login">Sign in as a customer</Link> to write a review.</p>}
      </section>
    </main>
  );
}
