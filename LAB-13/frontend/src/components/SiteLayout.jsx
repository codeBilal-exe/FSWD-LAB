import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import { useStore } from "../context/StoreContext.jsx";

export default function SiteLayout() {
  const { productsLoading, products, catalogError, user, logout, cart } = useStore();
  const location = useLocation();
  const count = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    window.requestAnimationFrame(() => {
      if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
  }, [location.pathname, location.hash]);

  return (
    <div id="top">
      <Header cartCount={count} user={user} onSignOut={logout} />
      {!productsLoading && catalogError && (
        <div className="api-notice" role="status">
          {catalogError} Start the backend and database, then refresh this page.
        </div>
      )}
      <Outlet />
      <footer>
        <a className="brand" href="/#top">northstar<span>.</span></a>
        <span>Good things for everyday life &middot; &copy; 2026 Northstar</span>
        <a href="/#top">Back to top &uarr;</a>
      </footer>
    </div>
  );
}
