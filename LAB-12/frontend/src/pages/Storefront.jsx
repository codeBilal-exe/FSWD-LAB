import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HeroSection from "../components/HeroSection.jsx";
import ShopToolbar from "../components/ShopToolbar.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Toast from "../components/Toast.jsx";
import { useStore } from "../context/StoreContext.jsx";
import northstarMark from "../assets/northstar-mark.svg";

export default function Storefront() {
  const { products, reviews, productsLoading, user, addCartItem } = useStore();
  const [category, setCategory] = useState("All products");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);
  const navigate = useNavigate();
  const categories = useMemo(() => ["All products", ...new Set(products.map((product) => product.category))], [products]);
  const filteredProducts = useMemo(() => {
    let visible = products.filter((product) =>
      (category === "All products" || product.category === category) &&
      `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query.trim().toLowerCase()),
    );
    if (sort === "low") visible = [...visible].sort((a, b) => a.price - b.price);
    if (sort === "high") visible = [...visible].sort((a, b) => b.price - a.price);
    return visible;
  }, [category, products, query, sort]);
  const averageRating = (productId) => {
    const productReviews = reviews.filter((review) => Number(review.productId) === productId);
    return productReviews.length
      ? Math.round(productReviews.reduce((sum, review) => sum + Number(review.rating), 0) / productReviews.length)
      : 5;
  };

  async function addToBag(product) {
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/" }, message: "Sign in to add items to your bag." } });
      return;
    }
    if (user.role !== "customer") {
      setNotice("Store administrators cannot place customer orders.");
      return;
    }
    setBusyId(product.id);
    try {
      await addCartItem(product.id);
      setNotice(`${product.name} added to your bag`);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusyId(null);
      window.setTimeout(() => setNotice(""), 3200);
    }
  }

  return (
    <>
      <main>
        <HeroSection />
        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CURATED FOR YOU</p>
              <h2>Shop all</h2>
              <p>Useful objects. Thoughtfully chosen.</p>
            </div>
            <label className="sort-label">
              Sort by
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
          <ShopToolbar category={category} categories={categories} onCategoryChange={setCategory} query={query} onQueryChange={setQuery} />
          <div className="results-line">
            <span>{productsLoading ? "Loading catalogue..." : `${filteredProducts.length.toString().padStart(2, "0")} considered essentials`}</span>
            <span>SECURE CHECKOUT &middot; STOCK CHECKED LIVE</span>
          </div>
          {filteredProducts.length ? (
            <div className="product-grid">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={{ ...product, rating: averageRating(product.id) }} onAdd={addToBag} busy={busyId === product.id} />)}
            </div>
          ) : (
            <div className="no-results">
              <span aria-hidden="true">&#10035;</span>
              <h3>{productsLoading ? "Opening the shelves..." : "Nothing on this shelf."}</h3>
              <p>{productsLoading ? "The catalogue is loading from the store API." : "Try another search or browse all products."}</p>
              {!productsLoading && <button className="dark-button" onClick={() => { setCategory("All products"); setQuery(""); }}>Show all products</button>}
            </div>
          )}
        </section>
        <section className="story-strip" id="story">
          <img className="story-mark-img" src={northstarMark} alt="Northstar star mark" />
          <div>
            <p className="eyebrow">A LITTLE LESS, A LITTLE BETTER</p>
            <h2>Everyday things deserve<br />a little more thought.</h2>
          </div>
          <p>We look for the details that make the ordinary feel considered: honest materials, useful design, and things that earn their place.</p>
        </section>
        <section className="review-strip" id="reviews">
          <span className="rating" aria-label="Customer reviews">{"★".repeat(5)}</span>
          <p>{reviews.length ? `Read ${reviews.length} notes from Northstar customers.` : "Thoughtful things, chosen for everyday life."}</p>
          <span>{reviews.length ? "Reviews load from the public store API" : "Be the first to share a product review"}</span>
        </section>
      </main>
      <Toast message={notice} onDismiss={() => setNotice("")} />
    </>
  );
}
