import AnnouncementBar from "./AnnouncementBar.jsx";

export default function Header({ cartCount, onOpenCart }) {
  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Northstar home">
          northstar<span>.</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#shop">Shop</a>
          <a href="#story">Our story</a>
          <a href="#reviews">Reviews</a>
        </nav>
        <button
          className="bag-button"
          onClick={onOpenCart}
          aria-label={`Open bag, ${cartCount} items`}
        >
          Bag <span className="bag-count">{cartCount}</span>
        </button>
      </header>
    </>
  );
}
