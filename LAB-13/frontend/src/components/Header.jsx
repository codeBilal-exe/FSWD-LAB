import AnnouncementBar from "./AnnouncementBar.jsx";
import { Link, useNavigate } from "react-router-dom";

export default function Header({ cartCount, user, onSignOut }) {
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await onSignOut();
    } catch {
      // Clear the local session and return to the public storefront even if the API is offline.
    }
    navigate("/");
  }

  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Northstar home">
          northstar<span>.</span>
        </Link>
        <nav aria-label="Main navigation">
          <a href="/#shop">Shop</a>
          <a href="/#story">Our story</a>
          <a href="/#reviews">Reviews</a>
        </nav>
        <div className="header-actions">
          {user?.role === "customer" && <Link className="header-link" to="/account/orders">Orders</Link>}
          {user?.role === "admin" && <Link className="header-link" to="/admin">Admin</Link>}
          {user ? (
            <button className="header-link sign-out-link" onClick={handleSignOut}>Sign out</button>
          ) : (
            <Link className="header-link" to="/login">Sign in</Link>
          )}
          <Link className="bag-button" to={user?.role === "customer" ? "/cart" : user?.role === "admin" ? "/admin" : "/login"} state={!user ? { from: { pathname: "/cart" } } : undefined} aria-label={`Open bag, ${cartCount} items`}>
          Bag <span className="bag-count">{cartCount}</span>
          </Link>
        </div>
      </header>
    </>
  );
}
