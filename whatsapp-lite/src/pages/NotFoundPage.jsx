import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: "1rem", background: "var(--bg-base)", color: "var(--text-primary)" }}>
      <span style={{ fontSize: "4rem" }}>🌫️</span>
      <h1 style={{ fontFamily: "var(--font-mono)", fontSize: "1.25rem" }}>404 — Page not found</h1>
      <Link to="/home" style={{ color: "var(--primary)", fontWeight: 600 }}>← Back to Home</Link>
    </div>
  );
}
