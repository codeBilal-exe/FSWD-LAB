import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";

const StoreContext = createContext(null);
const TOKEN_KEY = "northstar-lab12-token";

export function normalizeProduct(product) {
  return {
    ...product,
    id: Number(product.id),
    price: Number(product.price),
    stock: Number(product.stock || 0),
    rating: 5,
    description: product.description || "Thoughtfully made for everyday life.",
    image: product.imageUrl || "",
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const [productsLoading, setProductsLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [cartLoading, setCartLoading] = useState(false);

  const refreshProducts = useCallback(async () => {
    try {
      const response = await apiRequest("/products");
      setProducts((Array.isArray(response) ? response : []).map(normalizeProduct));
      setCatalogError("");
    } catch (error) {
      setCatalogError(error.message);
      throw error;
    }
  }, []);

  const refreshReviews = useCallback(async () => {
    const response = await apiRequest("/reviews");
    setReviews(Array.isArray(response) ? response : []);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/products"), apiRequest("/reviews")])
      .then(([productRows, reviewRows]) => {
        if (!active) return;
        setProducts((Array.isArray(productRows) ? productRows : []).map(normalizeProduct));
        setReviews(Array.isArray(reviewRows) ? reviewRows : []);
        setCatalogError("");
      })
      .catch((error) => {
        if (active) {
          setCatalogError(error.message);
          console.error("Could not load the public store data:", error);
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      setUser(null);
      setCart([]);
      setAuthLoading(false);
      return undefined;
    }
    setAuthLoading(true);
    apiRequest("/auth/me", { token })
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const refreshCart = useCallback(async () => {
    if (!token || !user || user.role !== "customer") {
      setCart([]);
      return [];
    }
    setCartLoading(true);
    try {
      const response = await apiRequest("/cart/me", { token });
      const productById = new Map(products.map((product) => [product.id, product]));
      const rows = (response?.items || []).flatMap((item) => {
        const product = productById.get(Number(item.productId));
        return product ? [{ ...product, quantity: Number(item.quantity) }] : [];
      });
      setCart(rows);
      return rows;
    } finally {
      setCartLoading(false);
    }
  }, [products, token, user]);

  useEffect(() => {
    if (!authLoading && user?.role === "customer" && products.length) {
      refreshCart().catch((error) => console.error("Could not load your cart:", error));
    } else if (user?.role !== "customer") {
      setCart([]);
    }
  }, [authLoading, products.length, refreshCart, user]);

  const login = useCallback(async (credentials) => {
    const result = await apiRequest("/auth/login", { method: "POST", body: credentials });
    localStorage.setItem(TOKEN_KEY, result.accessToken);
    setUser(result.user);
    setToken(result.accessToken);
    return result.user;
  }, []);

  const register = useCallback(async (details) => {
    const result = await apiRequest("/auth/register", { method: "POST", body: details });
    localStorage.setItem(TOKEN_KEY, result.accessToken);
    setUser(result.user);
    setToken(result.accessToken);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (token) await apiRequest("/auth/logout", { method: "POST", token });
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setUser(null);
      setCart([]);
    }
  }, [token]);

  const addCartItem = useCallback(async (productId, quantity = 1) => {
    if (!token || user?.role !== "customer") throw new Error("Sign in with a customer account to use your bag.");
    await apiRequest("/cart/me/items", { method: "POST", token, body: { productId: Number(productId), quantity } });
    await refreshCart();
  }, [refreshCart, token, user]);

  const setCartQuantity = useCallback(async (productId, quantity) => {
    if (!token || user?.role !== "customer") throw new Error("Sign in with a customer account to use your bag.");
    if (quantity <= 0) {
      await apiRequest(`/cart/me/items/${productId}`, { method: "DELETE", token });
    } else {
      await apiRequest(`/cart/me/items/${productId}`, { method: "PATCH", token, body: { quantity } });
    }
    await refreshCart();
  }, [refreshCart, token, user]);

  const removeCartItem = useCallback(async (productId) => {
    if (!token) throw new Error("Sign in to update your bag.");
    await apiRequest(`/cart/me/items/${productId}`, { method: "DELETE", token });
    await refreshCart();
  }, [refreshCart, token]);

  const createReview = useCallback(async (review) => {
    if (!token) throw new Error("Sign in to leave a review.");
    await apiRequest("/reviews", { method: "POST", token, body: review });
    await refreshReviews();
  }, [refreshReviews, token]);

  const value = useMemo(() => ({
    products,
    reviews,
    user,
    token,
    authLoading,
    productsLoading,
    catalogError,
    cartLoading,
    cart,
    refreshProducts,
    refreshReviews,
    refreshCart,
    login,
    register,
    logout,
    addCartItem,
    setCartQuantity,
    removeCartItem,
    createReview,
  }), [products, reviews, user, token, authLoading, productsLoading, catalogError, cartLoading, cart, refreshProducts, refreshReviews, refreshCart, login, register, logout, addCartItem, setCartQuantity, removeCartItem, createReview]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be rendered inside StoreProvider.");
  return value;
}
