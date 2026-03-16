import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import { APP_MARK, APP_NAME } from "../constants/brand";
import styles from "./AuthPage.module.css";

const STEPS = ["phone", "reset", "done"];

export default function ForgotPasswordPage() {
  const navigate          = useNavigate();
  const [step, setStep]   = useState(0);
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm,     setConfirm]     = useState("");
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim()) { setError("Phone number is required."); return; }
    setError("");
    setStep(1);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (newPassword !== confirm)                 { setError("Passwords do not match."); return; }
    setError("");
    try {
      setLoading(true);
      await authService.resetPassword({ phone, newPassword });
      setStep(2);
    } catch (err) {
      setError(err.message || "Reset failed. Please try again.");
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

        {/* Step indicators */}
        <div className={styles.stepIndicator}>
          {STEPS.map((_, i) => (
            <div key={i} className={`${styles.step} ${i <= step ? styles.stepActive : ""}`} />
          ))}
        </div>

        {error && <div className="alert alert-danger py-2 mb-3" role="alert">{error}</div>}

        {/* Step 0 — enter phone */}
        {step === 0 && (
          <>
            <h2 className={styles.heading}>Reset password</h2>
            <p className={styles.subheading}>Enter your phone number to continue</p>
            <form onSubmit={handlePhoneSubmit} noValidate>
              <div className={styles.formGroup}>
                <label htmlFor="phone" className={styles.label}>Phone Number</label>
                <input id="phone" type="tel" className={styles.input} placeholder="+1 555 000 0000"
                  value={phone} onChange={(e) => { setPhone(e.target.value); setError(""); }} required />
              </div>
              <button type="submit" className={styles.submitBtn}>Continue</button>
            </form>
          </>
        )}

        {/* Step 1 — enter new password */}
        {step === 1 && (
          <>
            <h2 className={styles.heading}>New password</h2>
            <p className={styles.subheading}>Choose a strong password for <strong>{phone}</strong></p>
            <form onSubmit={handleReset} noValidate>
              <div className={styles.formGroup}>
                <label htmlFor="newPassword" className={styles.label}>New Password</label>
                <input id="newPassword" type="password" className={styles.input} placeholder="Min. 6 characters"
                  value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setError(""); }} required />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="confirm" className={styles.label}>Confirm Password</label>
                <input id="confirm" type="password" className={styles.input} placeholder="Repeat password"
                  value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} required />
              </div>
              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? <><span className="spinner-border spinner-border-sm me-2" />Resetting…</> : "Reset password"}
              </button>
            </form>
          </>
        )}

        {/* Step 2 — success */}
        {step === 2 && (
          <>
            <span className={styles.successIcon}>✅</span>
            <h2 className={styles.heading}>Password reset!</h2>
            <p className={styles.subheading}>You can now sign in with your new password.</p>
            <button className={styles.submitBtn} style={{ marginTop: "1rem" }} onClick={() => navigate("/login")}>
              Back to sign in
            </button>
          </>
        )}

        <p className={styles.switchLink}>
          <Link to="/login" className={styles.link}>← Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
