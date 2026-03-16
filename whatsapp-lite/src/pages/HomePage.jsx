import { useState } from "react";
import HomeNavbar      from "../components/Home/HomeNavbar";
import ConversationList from "../components/Home/ConversationList";
import UserList        from "../components/Home/UserList";
import UserProfileModal from "../components/Common/UserProfileModal";
import { useHomeData } from "../hooks/useHomeData";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const { users, conversations, loadingUsers, loadingConversations, errorUsers, errorConversations, refresh } = useHomeData();
  const [refreshing, setRefreshing] = useState(false);
  const [profileUser, setProfileUser] = useState(null);

  const handleRefresh = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <div className={styles.page}>
      <HomeNavbar onRefresh={handleRefresh} refreshing={refreshing} />

      <div className={styles.ribbon}>
        <div className={styles.ribbonInner}>
          <span className={styles.stat}>
            <span className={styles.statNum}>{loadingConversations ? "—" : conversations.length}</span>
            <span className={styles.statLabel}>conversations</span>
          </span>
          <span className={styles.divider} />
          <span className={styles.stat}>
            <span className={styles.statNum}>{loadingUsers ? "—" : users.length}</span>
            <span className={styles.statLabel}>registered users</span>
          </span>
          <span className={styles.divider} />
          <span className={styles.stat}>
            <span className={`${styles.statNum} ${styles.online}`}>{loadingUsers ? "—" : users.filter((u) => u.isOnline).length}</span>
            <span className={styles.statLabel}>online now</span>
          </span>
        </div>
      </div>

      <main className={styles.main}>
        <div className="container-fluid h-100 px-3 px-md-4">
          <div className={`row g-3 g-md-4 ${styles.grid}`}>
            <div className="col-12 col-md-5 col-lg-4 d-flex flex-column">
              <ConversationList conversations={conversations} loading={loadingConversations} error={errorConversations} onOpenProfile={(u) => setProfileUser(u)} />
            </div>
            <div className="col-12 col-md-7 col-lg-8 d-flex flex-column">
              <UserList users={users} loading={loadingUsers} error={errorUsers} onOpenProfile={(u) => setProfileUser(u)} />
            </div>
          </div>
        </div>
      </main>

      <UserProfileModal open={!!profileUser} user={profileUser} onClose={() => setProfileUser(null)} />
    </div>
  );
}
