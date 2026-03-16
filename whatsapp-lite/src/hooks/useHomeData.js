import { useState, useEffect, useCallback } from "react";
import userService from "../services/userService";

export function useHomeData() {
  const [users,         setUsers]         = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loadingUsers,  setLoadingUsers]  = useState(true);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [errorUsers,    setErrorUsers]    = useState(null);
  const [errorConversations, setErrorConversations]    = useState(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;

    userService.getAllUsers()
      .then((d) => { if (!cancelled) setUsers(d); })
      .catch((e) => { if (!cancelled) setErrorUsers(e.message ?? "Failed to load users."); })
      .finally(() => { if (!cancelled) { 
        setLoadingUsers(false); 
      } });

    userService.getConversations()
      .then((d) => { if (!cancelled) setConversations(d); })
      .catch((e) => { if (!cancelled) setErrorConversations(e.message ?? "Failed to load conversations."); })
      .finally(() => { if (!cancelled) {
        setLoadingConversations(false); 
      } });

    return () => { cancelled = true; };
  }, [tick]);


  return { users, conversations, loadingUsers, loadingConversations, errorUsers, errorConversations, refresh };
}
