import { useState, useMemo } from "react";
import UserCard      from "./UserCard";
import SectionHeader from "./SectionHeader";
import SkeletonCard  from "./SkeletonCard";
import styles from "./UserList.module.css";

export default function UserList({ users, loading, error, onOpenProfile }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return users;
    const q = query.toLowerCase();
    return users.filter((u) =>
      (u.name || u.username || "").toLowerCase().includes(q) ||
      (u.phone || u.phoneNumber || "").includes(q) ||
      (u.email || "").toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <section className={styles.panel} aria-label="All registered users">
      <SectionHeader icon="👥" title="Friends" badge={!loading && !error ? users.length : null} badgeTitle="Total registered users" />

      <div className={styles.searchBar}>
        <span className={styles.searchIcon} aria-hidden>🔍</span>
        <input type="search" className={styles.searchInput} placeholder="Search by name or phone…"
          value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search users" />
        {query && <button className={styles.clearBtn} onClick={() => setQuery("")} aria-label="Clear search">×</button>}
      </div>

      <div className={styles.body} role="list">
        {loading && Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}

        {!loading && error && (
          <div className={styles.stateBox} role="alert">
            <span className={styles.stateIcon}>⚠</span>
            <p className={styles.stateTitle}>Couldn't load users</p>
            <p className={styles.stateSub}>{error}</p>
          </div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className={styles.stateBox}>
            <span className={styles.stateIcon}>🌐</span>
            <p className={styles.stateTitle}>No users yet</p>
            <p className={styles.stateSub}>Once others register, they'll appear here.</p>
          </div>
        )}

        {!loading && !error && users.length > 0 && filtered.length === 0 && (
          <div className={styles.stateBox}>
            <span className={styles.stateIcon}>🔍</span>
            <p className={styles.stateTitle}>No results for "{query}"</p>
            <p className={styles.stateSub}>Try a different name or phone number.</p>
          </div>
        )}

        {!loading && !error && filtered.map((user, i) => (
          <UserCard key={user.id} user={user} index={i} onOpenProfile={onOpenProfile} />
        ))}
      </div>

      {!loading && !error && query && filtered.length > 0 && (
        <p className={styles.resultCount}>Showing {filtered.length} of {users.length} users</p>
      )}
    </section>
  );
}
