import { categories } from "../data/products.js";

export default function ShopToolbar({
  category,
  onCategoryChange,
  query,
  onQueryChange,
}) {
  return (
    <div className="shop-tools">
      <div className="category-list" aria-label="Filter by category">
        {categories.map((item) => (
          <button
            key={item}
            className={
              category === item ? "category-choice active" : "category-choice"
            }
            onClick={() => onCategoryChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="search-box">
        <span aria-hidden="true">&#x2315;</span>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Find something..."
          aria-label="Search products"
        />
        {query && (
          <button onClick={() => onQueryChange("")} aria-label="Clear search">
            &times;
          </button>
        )}
      </label>
    </div>
  );
}
