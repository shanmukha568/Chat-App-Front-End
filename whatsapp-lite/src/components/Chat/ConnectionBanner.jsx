import { useState, useEffect } from "react";
import { useConnectionStatus } from "../../socket/useSocket";
import styles from "./ConnectionBanner.module.css";

export default function ConnectionBanner() {
  const { isConnected, isDisconnected } = useConnectionStatus();
  const [visible,  setVisible]  = useState(false);
  const [justBack, setJustBack] = useState(false);

  useEffect(() => {
    let showTimer;
    let hideTimer;
    if (isDisconnected) {
      showTimer = setTimeout(() => {
        setVisible(true); 
        setJustBack(false);
      }, 0);
    } else if (isConnected && visible) {
      showTimer = setTimeout(() => setJustBack(true), 0);
      hideTimer = setTimeout(() => { 
        setVisible(false); 
        setJustBack(false); 
      }, 2000);
    }
    return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
  }, [isConnected, isDisconnected, visible]);


  if (!visible) return null;

  return (
    <div className={`${styles.banner} ${justBack ? styles.back : styles.offline}`} role="status" aria-live="polite">
      <span className={`${styles.dot} ${justBack ? "" : styles.dotOff}`} />
      {justBack ? "Back online" : "Connecting…"}
    </div>
  );
}
