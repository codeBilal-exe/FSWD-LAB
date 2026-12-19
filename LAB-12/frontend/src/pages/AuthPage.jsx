import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext.jsx";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const values = {
      email: String(form.get("email") || "").trim(),
      password: String(form.get("password") || ""),
    };
    if (isRegister) values.name = String(form.get("name") || "").trim();
    try {
      const user = isRegister ? await register(values) : await login(values);
      const destination = user.role === "admin" ? "/admin" : (location.state?.from?.pathname || "/");
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">NORTHSTAR ACCOUNT</p>
        <h1>{isRegister ? "Join us." : "Welcome back."}</h1>
        <p className="auth-intro">{isRegister ? "Create an account to keep your bag and orders together." : "Sign in to see your bag and continue to checkout."}</p>
        {location.state?.message && <p className="form-notice">{location.state.message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="auth-form" onSubmit={submit}>
          {isRegister && <label className="checkout-field">Full name<input name="name" autoComplete="name" minLength="2" required /></label>}
          <label className="checkout-field">Email address<input name="email" type="email" autoComplete="email" required /></label>
          <label className="checkout-field">Password<input name="password" type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} minLength="8" required /><span className="field-hint">Use at least 8 characters.</span></label>
          <label className="auth-show-password"><input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} /> Show password</label>
          <button className="dark-button auth-submit" disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create account" : "Sign in"}</button>
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "New to Northstar?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
      </section>
    </main>
  );
}
