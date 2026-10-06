import React, { useState, useEffect, useRef } from "react";
import { UserProfile } from "../types";
import { MessageCircleQuestion, Send, Trash2, Loader2, Bot, User, RefreshCw } from "lucide-react";
import { postJSON } from "../utils/api";
import { RichText } from "./RichText";

interface DoubtSolverProps {
  profile: UserProfile;
  initialQuestion?: string;
  onConsumeInitialQuestion?: () => void;
  onStudied?: () => void;
}

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const CHAT_KEY = "spark_doubt_chat_v1";
const MAX_LEN = 1500;

const SUGGESTIONS = [
  "Explain Newton's third law with a real-life example",
  "How do I balance a chemical equation step by step?",
  "What's the difference between mitosis and meiosis?",
  "Solve: x² - 5x + 6 = 0 and explain each step",
];

function loadChat(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((m) => m && typeof m.text === "string") : [];
  } catch {
    return [];
  }
}

export const DoubtSolver: React.FC<DoubtSolverProps> = ({ profile, initialQuestion, onConsumeInitialQuestion, onStudied }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(loadChat);
  const [input, setInput] = useState("");
  const [subject, setSubject] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const [error, setError] = useState<{ text: string; question: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      /* ignore */
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  const ask = async (question: string) => {
    const q = question.trim().slice(0, MAX_LEN);
    if (!q) return;
    if (loadingRef.current) {
      setInput(q); // keep it in the box so it can be sent once the current answer arrives
      return;
    }
    loadingRef.current = true;

    const history = messagesRef.current.slice(-8);
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setError(null);
    setLoading(true);

    const data = await postJSON<any>(
      "/api/doubts/ask",
      { question: q, board: profile.board, grade: profile.grade, subject, history },
      55_000
    );

    if (data?.success && typeof data.answer === "string") {
      setMessages((prev) => [...prev, { role: "model", text: data.answer }]);
      onStudied?.();
    } else {
      // Remove the unanswered question so a retry doesn't duplicate it.
      setMessages((prev) => (prev.length && prev[prev.length - 1].role === "user" ? prev.slice(0, -1) : prev));
      setError({
        text: data?.error || "Couldn't reach the AI tutor. Check your internet connection and try again.",
        question: q,
      });
    }
    loadingRef.current = false;
    setLoading(false);
  };

  // A doubt sent from a reel ("Ask AI" button) is asked automatically (once).
  const consumedRef = useRef("");
  useEffect(() => {
    if (!initialQuestion) {
      consumedRef.current = "";
      return;
    }
    if (consumedRef.current !== initialQuestion) {
      consumedRef.current = initialQuestion;
      ask(initialQuestion);
      onConsumeInitialQuestion?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ask(input);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-2 sm:py-4">
      <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-3xl shadow-2xl shadow-cyan-500/10 text-slate-100 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-2xl bg-cyan-950 border border-cyan-500/50 flex-shrink-0">
              <MessageCircleQuestion className="w-6 h-6 text-cyan-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-extrabold text-cyan-300">Ask AI - Doubt Solver</h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Step-by-step answers for {profile.board} {profile.grade}
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold flex items-center gap-1.5 flex-shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="p-3 sm:p-5 space-y-4 min-h-[300px] max-h-[60dvh] overflow-y-auto overscroll-contain">
          {messages.length === 0 && !loading && (
            <div className="text-center py-6">
              <Bot className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
              <p className="text-slate-200 font-bold">Stuck on something? Ask me anything from your syllabus.</p>
              <p className="text-slate-400 text-xs mt-1 mb-4">I'll explain it step by step, the way your exam expects.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-xs text-slate-300 hover:text-cyan-200 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2.5 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  m.role === "user" ? "bg-fuchsia-500/20 border border-fuchsia-400/50" : "bg-cyan-500/20 border border-cyan-400/50"
                }`}
              >
                {m.role === "user" ? <User className="w-4 h-4 text-fuchsia-300" /> : <Bot className="w-4 h-4 text-cyan-300" />}
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === "user"
                    ? "bg-fuchsia-950/60 border border-fuchsia-500/40 text-slate-100 whitespace-pre-wrap break-words"
                    : "bg-slate-950 border border-slate-800 text-slate-200"
                }`}
              >
                {m.role === "user" ? m.text : <RichText text={m.text} />}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5">
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center">
                <Bot className="w-4 h-4 text-cyan-300" />
              </div>
              <div className="rounded-2xl px-4 py-3 bg-slate-950 border border-slate-800 text-sm text-cyan-300 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Thinking it through...
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-rose-950/50 border border-rose-500/50 text-rose-200 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>{error.text}</span>
              <button
                onClick={() => ask(error.question)}
                className="px-3 py-1.5 rounded-xl bg-rose-900/60 hover:bg-rose-800 border border-rose-500/50 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Try again
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950/60 space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-mono text-slate-400 font-bold uppercase flex-shrink-0">Subject:</span>
            {["", ...profile.selectedSubjects].map((s) => (
              <button
                key={s || "any"}
                onClick={() => setSubject(s)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap flex-shrink-0 ${
                  subject === s ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-slate-300 border border-slate-800"
                }`}
              >
                {s || "Any"}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_LEN))}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder="Type your doubt... e.g. Why is the sky blue?"
              className="flex-1 resize-none bg-slate-900 border border-slate-700 rounded-2xl px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-11 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 flex-shrink-0"
              aria-label="Send"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
          <p className="text-[10px] text-slate-500 text-center">AI can make mistakes - double-check important facts with your textbook or teacher.</p>
        </div>
      </div>
    </div>
  );
};
