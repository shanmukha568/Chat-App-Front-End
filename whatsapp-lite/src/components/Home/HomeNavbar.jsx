import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../utils/authStore";
import authService from "../../services/authService";
import { getInitials, stringToColor } from "../../utils/helpers";
import ProfileDialog from "./ProfileDialog";
import { APP_MARK, APP_NAME } from "../../constants/brand";
import styles from "./HomeNavbar.module.css";

export default function HomeNavbar({ onRefresh, refreshing }) {
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();
  const [profileOpen, setProfileOpen] = useState(false);
  const displayName = user?.name || user?.username || "You";
  const avatarColor = stringToColor(displayName);

  const handleLogout = async () => {
    await authService.logout().catch(() => {});
    clearAuth();
    navigate("/login");
  };

  return (
    <nav className={styles.navbar} role="banner">
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden>{APP_MARK}</span>
        <span className={styles.brandName}>{APP_NAME}</span>
      </div>
      <div className={styles.controls}>
        <button className={styles.iconBtn} onClick={onRefresh} disabled={refreshing} title="Refresh" aria-label="Refresh">
          <span className={styles.refreshIcon} style={{ animationPlayState: refreshing ? "running" : "paused" }} aria-hidden>↻</span>
        </button>
        <button className={styles.userPill} type="button" onClick={() => setProfileOpen(true)} title="Profile" aria-label="Profile">
          <div className={styles.userAvatar} style={{ background: user?.avatar ? "transparent" : avatarColor }} aria-hidden>
            {user?.avatar ? <img src={user.avatar} alt={displayName} className={styles.userAvatarImg} /> : getInitials(displayName)}
          </div>
          <span className={styles.userName}>{displayName}</span>
        </button>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Sign out" aria-label="Sign out">
          <span aria-hidden>⏻</span>
          <span className={styles.logoutLabel}>Sign out</span>
        </button>
      </div>

      {profileOpen && <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />}
    </nav>
  );
}
