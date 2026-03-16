export const SOCKET_EVENTS = Object.freeze({
  SYS_CONNECT:          "connect",
  SYS_DISCONNECT:       "disconnect",
  SYS_CONNECT_ERROR:    "connect_error",
  SYS_RECONNECTING:     "reconnect_attempt",
  SYS_RECONNECTED:      "reconnect",
  SYS_RECONNECT_FAILED: "reconnect_failed",

  EMIT_SEND_MESSAGE:       "send_message",
  EMIT_MESSAGE_SEEN:       "message_seen",
  EMIT_MESSAGE_DELIVERED:  "message_delivered",
  EMIT_JOIN_CONVERSATION:  "conversation:join",
  EMIT_LEAVE_CONVERSATION: "conversation:leave",
  EMIT_TYPING_START:       "typing:start",
  EMIT_TYPING_STOP:        "typing:stop",

  ON_RECEIVE_MESSAGE:       "receive_message",
  ON_UPDATE_MESSAGE_STATUS: "update_message_status",
  ON_TYPING_START:          "typing:start",
  ON_TYPING_STOP:           "typing:stop",
  ON_USER_ONLINE:           "user:online",
  ON_USER_OFFLINE:          "user:offline",
});
