// POSTs JSON to one of our /api routes with a time limit.
// Returns null on ANY problem (offline, timeout, server error, HTML error
// page instead of JSON...) so callers can simply fall back to local content.
export async function postJSON<T = any>(url: string, body: unknown, timeoutMs = 30_000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
      signal: controller.signal,
    });
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !type.includes("application/json")) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function isValidLink(s: any): s is { title: string; url: string } {
  return !!s && typeof s.title === "string" && typeof s.url === "string" && /^https?:\/\//i.test(s.url);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy method */
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}
