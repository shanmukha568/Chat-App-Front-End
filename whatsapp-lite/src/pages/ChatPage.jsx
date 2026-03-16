import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ChatHeader       from "../components/Chat/ChatHeader";
import ChatWindow       from "../components/Chat/ChatWindow";
import ConnectionBanner from "../components/Chat/ConnectionBanner";
import UserProfileModal from "../components/Common/UserProfileModal";
import { useChat }      from "../hooks/useChat";
import { usePresence, useTypingIndicator } from "../socket/useSocket";
import styles from "./ChatPage.module.css";

export default function ChatPage() {
  const { userId } = useParams();
  const navigate   = useNavigate();
  const [profileUser, setProfileUser] = useState(null);

  useEffect(() => { if (!userId) navigate("/home", { replace: true }); }, [userId, navigate]);

  const {
    conversation, participant, messages, loadingInit, loadingMore,
    sendingMessage, error, isTyping, hasMore, sendMessage, loadMoreMessages, retryMessage,
  } = useChat(userId);

  const { isOnline, lastSeen } = usePresence(userId, {
    isOnline: participant?.isOnline,
    lastSeen: participant?.lastSeen,
  });

  const { notifyTyping } = useTypingIndicator(conversation?.id ?? "");

  if (!userId) return null;

  const liveParticipant = participant ? { ...participant, isOnline, lastSeen } : null;

  return (
    <div className={styles.page}>
      <ConnectionBanner />
      <ChatHeader participant={liveParticipant} isTyping={isTyping} onOpenProfile={(u) => u && setProfileUser(u)} />
      <ChatWindow
        participant={liveParticipant}
        messages={messages}
        loading={loadingInit}
        loadingMore={loadingMore}
        hasMore={hasMore}
        isTyping={isTyping}
        sendingMessage={sendingMessage}
        error={error}
        conversationId={conversation?.id}
        onSend={sendMessage}
        onLoadMore={loadMoreMessages}
        onRetry={retryMessage}
        onTyping={notifyTyping}
      />

      <UserProfileModal open={!!profileUser} user={profileUser} onClose={() => setProfileUser(null)} />
    </div>
  );
}
