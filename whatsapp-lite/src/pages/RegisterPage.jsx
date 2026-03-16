import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import { useAuthStore } from "../utils/authStore";
import { APP_MARK, APP_NAME } from "../constants/brand";
import styles from "./AuthPage.module.css";

export default function RegisterPage() {
  const navigate    = useNavigate();
  const { setAuth } = useAuthStore();
  const [form,    setForm]    = useState({ name: "", phone: "", email: "", password: "", confirmPassword: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError("");
  };

  const validate = () => {
    if (!form.name.trim())                                      return "Name is required.";
    if (!form.phone.trim())                                     return "Phone number is required.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Enter a valid email.";
    if (!form.password || form.password.length < 6)            return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword)                 return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    try {
      setLoading(true);
      const { user, token } = await authService.register(form);
      setAuth(user, token);
      navigate("/home");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name",            label: "Full Name",       type: "text",     placeholder: "John Doe" },
    { name: "phone",           label: "Phone Number",    type: "tel",      placeholder: "+1 555 000 0000" },
    { name: "email",           label: "Email (optional)",type: "email",    placeholder: "you@example.com" },
    { name: "password",        label: "Password",        type: "password", placeholder: "Min. 6 characters" },
    { name: "confirmPassword", label: "Confirm Password",type: "password", placeholder: "Repeat password" },
  ];

  return (
    <div className={styles.authWrapper}>
      <div className={styles.authCard}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>{APP_MARK}</span>
          <h1 className={styles.logoText}>{APP_NAME}</h1>
        </div>
        <h2 className={styles.heading}>Create account</h2>
        <p className={styles.subheading}>Start chatting in seconds</p>

        {error && <div className="alert alert-danger py-2 animate-fade-in" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {fields.map(({ name, label, type, placeholder }) => (
            <div className={styles.formGroup} key={name}>
              <label htmlFor={name} className={styles.label}>{label}</label>
              <input id={name} name={name} type={type} className={styles.input}
                placeholder={placeholder} value={form[name]} onChange={handleChange} />
            </div>
          ))}
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating account…</> : "Create account"}
          </button>
        </form>

        <p className={styles.switchLink}>
          Already have an account? <Link to="/login" className={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
