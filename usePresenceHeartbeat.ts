import { useEffect } from "react";

const SESSION_KEY = "spark_session_id_v1";
const HEARTBEAT_INTERVAL_MS = 20_000; // server treats you as "online" for 45s after a ping

function makeId(): string {
  // crypto.randomUUID only exists on HTTPS pages - fall back so the app never
  // crashes when opened over plain http (e.g. testing on a phone over Wi-Fi).
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function getSessionId(): string {
  // sessionStorage: each open tab/device counts as one "person online".
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = makeId();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return makeId();
  }
}

/**
 * Sends a small "I'm here" ping to /api/presence/ping while the tab is open
 * and visible, for the live "students online" counter in the Dev Portal.
 * Stops pinging entirely if presence isn't set up on the server, so it never
 * wastes your Vercel function quota.
 */
export function usePresenceHeartbeat() {
  useEffect(() => {
    const sessionId = getSessionId();
    let stopped = false;

    const sendHeartbeat = () => {
      if (stopped || document.visibilityState === "hidden") return;
      fetch("/api/presence/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.reason === "presence_not_configured") {
            stopped = true;
            clearInterval(interval);
          }
        })
        .catch(() => {
          /* non-critical */
        });
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") sendHeartbeat();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
