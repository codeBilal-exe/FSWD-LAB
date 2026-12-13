import { formatCurrency } from "../utils/format.js";

export default function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        <span className="category-tag">{product.category}</span>
      </div>
      <div className="product-info">
        <div className="rating" aria-label={`${product.rating} out of 5 stars`}>
          {"★".repeat(product.rating)}
          <span>{"★".repeat(5 - product.rating)}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-actions">
          <strong>{formatCurrency(product.price)}</strong>
          <button className="add-button" onClick={() => onAdd(product)}>
            Add to bag <span>+</span>
          </button>
        </div>
      </div>
    </article>
  );
}
