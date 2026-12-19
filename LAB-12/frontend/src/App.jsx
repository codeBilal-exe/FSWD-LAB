import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { StoreProvider, useStore } from "./context/StoreContext.jsx";
import SiteLayout from "./components/SiteLayout.jsx";
import Storefront from "./pages/Storefront.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import NotFound from "./pages/NotFound.jsx";

function CustomerRoute() {
  const { user, authLoading } = useStore();
  const location = useLocation();
  if (authLoading) return <div className="route-loading">Checking your account...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== "customer") return <Navigate to="/admin" replace />;
  return <Outlet />;
}

function AdminRoute() {
  const { user, authLoading } = useStore();
  const location = useLocation();
  if (authLoading) return <div className="route-loading">Checking your account...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
}

function GuestRoute({ children }) {
  const { user, authLoading } = useStore();
  if (authLoading) return <div className="route-loading">Checking your account...</div>;
  return user ? <Navigate to={user.role === "admin" ? "/admin" : "/"} replace /> : children;
}

function RoutedApp() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Storefront />} />
        <Route path="products/:productId" element={<ProductPage />} />
        <Route path="login" element={<GuestRoute><AuthPage mode="login" /></GuestRoute>} />
        <Route path="register" element={<GuestRoute><AuthPage mode="register" /></GuestRoute>} />
        <Route element={<CustomerRoute />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="account/orders" element={<OrdersPage />} />
          <Route path="account/orders/:orderId" element={<OrdersPage />} />
        </Route>
        <Route path="admin" element={<AdminRoute />}>
          <Route index element={<AdminPage section="overview" />} />
          <Route path="products" element={<AdminPage section="products" />} />
          <Route path="orders" element={<AdminPage section="orders" />} />
          <Route path="customers" element={<AdminPage section="customers" />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <RoutedApp />
      </StoreProvider>
    </BrowserRouter>
  );
}
