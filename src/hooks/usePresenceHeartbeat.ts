import { useEffect } from "react";

const SESSION_KEY = "spark_session_id_v1";
const HEARTBEAT_INTERVAL_MS = 10_000; // check in every 10s; server treats you "online" for 25s

function getSessionId(): string {
  // sessionStorage (not localStorage) on purpose: a new browser tab = a new
  // "person online" signal, matching what a teacher watching the pilot
  // actually wants to see (open tabs/devices right now, not lifetime users).
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/**
 * Fires a lightweight "I'm here" ping to /api/presence/ping on an interval
 * for as long as the tab is open, so the live count in the Dev Portal stays
 * accurate. Silently does nothing if presence isn't configured yet.
 */
export function usePresenceHeartbeat() {
  useEffect(() => {
    const sessionId = getSessionId();

    const sendHeartbeat = () => {
      fetch("/api/presence/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      }).catch(() => {
        // Non-critical — if this fails the app itself is unaffected.
      });
    };

    sendHeartbeat(); // immediately on load
    const interval = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);
}
