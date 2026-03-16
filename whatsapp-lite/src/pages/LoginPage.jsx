import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import { useAuthStore } from "../utils/authStore";
import { APP_MARK, APP_NAME } from "../constants/brand";
import styles from "./AuthPage.module.css";

export default function LoginPage() {
  const navigate    = useNavigate();
  const { setAuth } = useAuthStore();
  const [form,    setForm]    = useState({ phone: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.phone.trim()) { setError("Phone number is required."); return; }
    if (!form.password)     { setError("Password is required."); return; }
    try {
      setLoading(true);
      const { user, token } = await authService.login(form);
      setAuth(user, token);
      navigate("/home");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authWrapper}>
      <div className={styles.authCard}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>{APP_MARK}</span>
          <h1 className={styles.logoText}>{APP_NAME}</h1>
        </div>
        <h2 className={styles.heading}>Welcome back</h2>
        <p className={styles.subheading}>Sign in to continue your chats</p>

        {error && <div className="alert alert-danger py-2 animate-fade-in" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.formGroup}>
            <label htmlFor="phone" className={styles.label}>Phone Number</label>
            <input id="phone" name="phone" type="tel" className={styles.input}
              placeholder="+91 9874563210" value={form.phone} onChange={handleChange} autoComplete="tel" required />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <input id="password" name="password" type="password" className={styles.input}
              placeholder="••••••••" value={form.password} onChange={handleChange} autoComplete="current-password" required />
            <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
          </div>
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Signing in…</> : "Sign in"}
          </button>
        </form>

        <p className={styles.switchLink}>
          Don't have an account? <Link to="/register" className={styles.link}>Register</Link>
        </p>
      </div>
    </div>
  );
}
