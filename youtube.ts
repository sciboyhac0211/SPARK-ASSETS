// YouTube helpers for the reels feed.
//
// The AI is good at writing study content but it often invents YouTube IDs
// that don't exist (or point at an unrelated video). So every AI-suggested
// video is checked before it reaches a student:
//   1. If YOUTUBE_API_KEY is set (optional), search YouTube for the topic.
//   2. Otherwise check the AI's ID with YouTube's public oEmbed endpoint
//      (no key needed): it must exist, allow embedding, and its title must
//      relate to the topic.
//   3. If neither works, the route uses a verified video from the curated library.

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "into", "what", "how", "why", "your", "this", "that",
  "explained", "explanation", "lesson", "class", "grade", "video", "basics", "introduction", "intro",
  "part", "chapter", "easy", "simple", "made", "minutes", "shorts", "learn", "physics", "chemistry",
  "mathematics", "maths", "math", "biology", "computer", "science", "economics", "law", "laws",
]);

const checkCache = new Map<string, { ok: boolean; title?: string }>();

export function extractVideoId(value: unknown): string | null {
  const s = String(value || "").trim();
  if (ID_RE.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

async function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Checks a video exists and can be embedded. Never throws. */
export async function checkVideo(id: string, timeoutMs = 3500): Promise<{ ok: boolean; title?: string }> {
  if (!ID_RE.test(id)) return { ok: false };
  const cached = checkCache.get(id);
  if (cached) return cached;
  try {
    const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
    const res = await fetchWithTimeout(url, timeoutMs);
    // 404 = doesn't exist, 401/403 = embedding disabled / private.
    const result = res.ok ? { ok: true, title: String(((await res.json()) as any)?.title || "") } : { ok: false };
    checkCache.set(id, result);
    return result;
  } catch {
    return { ok: false }; // network trouble - treat as unverified
  }
}

function keywords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
}

/** True if the video title shares at least one meaningful word with the topic. */
export function titleMatchesTopic(videoTitle: string, topicText: string): boolean {
  const titleWords = new Set(keywords(videoTitle));
  return keywords(topicText).some((w) => titleWords.has(w));
}

/** Official YouTube Data API search - only used if YOUTUBE_API_KEY is set. */
export async function searchVideo(query: string, timeoutMs = 4000): Promise<string | null> {
  const key = (process.env.YOUTUBE_API_KEY || "").trim();
  if (!key) return null;
  try {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "1",
      videoEmbeddable: "true",
      safeSearch: "strict",
      relevanceLanguage: "en",
      q: query,
      key,
    });
    const res = await fetchWithTimeout(`https://www.googleapis.com/youtube/v3/search?${params}`, timeoutMs);
    if (!res.ok) return null;
    const data: any = await res.json();
    const id = data?.items?.[0]?.id?.videoId;
    return typeof id === "string" && ID_RE.test(id) ? id : null;
  } catch {
    return null;
  }
}
