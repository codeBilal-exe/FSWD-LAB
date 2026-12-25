import { formatCurrency } from "../utils/format.js";
import { Link } from "react-router-dom";

export default function ProductCard({ product, onAdd, busy = false }) {
  return (
    <article className="product-card">
      <Link className="product-image-wrap product-image-link" to={`/products/${product.id}`} aria-label={`View ${product.name}`}>
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        <span className="category-tag">{product.category}</span>
      </Link>
      <div className="product-info">
        <div className="rating" aria-label={`${product.rating} out of 5 stars`}>
          {"★".repeat(product.rating)}
          <span>{"★".repeat(5 - product.rating)}</span>
        </div>
        <h3><Link className="product-title-link" to={`/products/${product.id}`}>{product.name}</Link></h3>
        <p>{product.description}</p>
        <div className="product-actions">
          <strong>{formatCurrency(product.price)}</strong>
          <button className="add-button" disabled={busy || product.stock <= 0} onClick={() => onAdd(product)}>
            {product.stock <= 0 ? "Sold out" : busy ? "Adding..." : "Add to bag"} <span>+</span>
          </button>
        </div>
      </div>
    </article>
  );
}
