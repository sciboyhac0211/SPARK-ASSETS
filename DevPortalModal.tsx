import React, { useState, useEffect } from "react";
import { Code2, CheckCircle, AlertCircle, Terminal, Copy, Lock, Users } from "lucide-react";
import { copyText } from "../utils/api";

interface DevPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DevPortalModal: React.FC<DevPortalModalProps> = ({ isOpen, onClose }) => {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [presenceConfigured, setPresenceConfigured] = useState(true);
  const [aiTest, setAiTest] = useState<null | "running" | { ok: boolean; model?: string; ms?: number; error?: string }>(null);
  
  // Passcode Protection State
  const [passcode, setPasscode] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      setPasscode("");
      setIsUnlocked(false);
      setErrorMsg("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isUnlocked) {
      setLoading(true);
      fetch("/api/dev/config")
        .then((res) => res.json())
        .then((data) => setConfig(data))
        .catch((err) => console.log("Dev portal config note:", err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, isUnlocked]);

  // Poll the live "who's online now" count every 5s while the portal is open.
  useEffect(() => {
    if (!isOpen || !isUnlocked) return;

    const fetchCount = () => {
      fetch("/api/presence/count")
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setOnlineCount(data.count);
            setPresenceConfigured(true);
          } else {
            setPresenceConfigured(false);
          }
        })
        .catch(() => setPresenceConfigured(false));
    };

    fetchCount();
    const interval = setInterval(fetchCount, 5000);
    return () => clearInterval(interval);
  }, [isOpen, isUnlocked]);

  const runAiTest = async () => {
    setAiTest("running");
    try {
      const res = await fetch("/api/dev/config?test=1", { cache: "no-store" });
      const data = await res.json();
      setAiTest(data?.aiTest || { ok: false, error: "Rate limited or no test result - try again in a minute" });
    } catch (err) {
      setAiTest({ ok: false, error: "Could not reach /api/dev/config" });
    }
  };

  if (!isOpen) return null;

  const handleClose = () => {
    setPasscode("");
    setIsUnlocked(false);
    setErrorMsg("");
    onClose();
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPass = passcode.trim().toLowerCase();
    if (cleanPass === "kdev0211" || cleanPass === "314159" || cleanPass === "dev2026") {
      setIsUnlocked(true);
      setErrorMsg("");
    } else {
      setErrorMsg("Invalid developer passcode. Access denied.");
    }
  };

  const sampleSnippet = `// SPARK Developer Integration Snippet
const response = await fetch('/api/reels/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    board: 'CBSE',
    subjects: ['Physics', 'Mathematics'],
    count: 3
  })
});
const data = await response.json();`;

  const copySnippet = async () => {
    if (await copyText(sampleSnippet)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-purple-500/50 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl text-slate-100 font-sans max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-950 border border-purple-500/50">
              <Code2 className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-purple-300">Developer API & Integration Portal</h3>
              <p className="text-xs text-slate-400 font-mono">
                {isUnlocked ? "Authorized Access" : "Authentication Required"}
              </p>
            </div>
          </div>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-200 font-bold px-2 text-lg">
            ✕
          </button>
        </div>

        {!isUnlocked ? (
          /* Passcode Textbox Gate */
          <div className="py-6 space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-purple-500/30 text-center">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-500/50 flex items-center justify-center mx-auto mb-3 text-purple-400">
                <Lock className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-purple-300 uppercase tracking-wider mb-1">
                Developer Authentication
              </h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Please enter the developer key into the textbox below to unlock the Developer Portal.
              </p>
            </div>

            <form onSubmit={handleUnlock} className="space-y-4 max-w-md mx-auto">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                  Enter Passcode:
                </label>
                <input
                  type="text"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setErrorMsg("");
                  }}
                  placeholder="Type passcode here..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none text-slate-100 font-mono text-sm tracking-wider"
                  autoFocus
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-300 text-xs font-mono flex items-center gap-2 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-purple-500/20"
                >
                  Unlock Portal
                </button>
              </div>
            </form>
          </div>
        ) : loading ? (
          <div className="py-12 text-center text-purple-300 font-mono text-sm animate-pulse">
            Loading developer configuration from backend...
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Live Presence Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-cyan-950/60 border border-emerald-500/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-500/40">
                  <Users className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Students Online Right Now</p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {presenceConfigured ? "Live · refreshes every 5s" : "Presence tracking not set up yet — see README"}
                  </p>
                </div>
              </div>
              <div className="text-3xl font-extrabold text-emerald-400 font-mono tabular-nums">
                {presenceConfigured ? (onlineCount ?? "…") : "—"}
              </div>
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block mb-1">Deployment</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> LIVE (Vercel Serverless)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block mb-1">Gemini AI Key</span>
                {config?.hasGeminiKey ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> CONNECTED
                  </span>
                ) : (
                  <span className="text-rose-400 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> NOT DETECTED
                  </span>
                )}
              </div>
            </div>

            {config?.hasGeminiKey && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-cyan-300">AI connection test</span>
                  <button
                    onClick={runAiTest}
                    disabled={aiTest === "running"}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950 border border-cyan-500/50 text-cyan-300 font-bold disabled:opacity-50"
                  >
                    {aiTest === "running" ? "Testing..." : "Test AI connection"}
                  </button>
                </div>
                {aiTest && aiTest !== "running" && (
                  <p className={aiTest.ok ? "text-emerald-300" : "text-rose-300"}>
                    {aiTest.ok
                      ? `✅ Working - model ${aiTest.model} answered in ${aiTest.ms} ms`
                      : `❌ Failed: ${aiTest.error || "no response"} (check the key, billing and model in Vercel)`}
                  </p>
                )}
              </div>
            )}

            {!config?.hasGeminiKey && (
              <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-xs leading-relaxed text-rose-200">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-400" /> No API key found on the server
                </p>
                <p>
                  This app never takes an API key typed into it — it only reads GEMINI_API_KEY from
                  your hosting provider's environment variables. Add it in Vercel: Project Settings →
                  Environment Variables → GEMINI_API_KEY, then redeploy for it to take effect.
                </p>
              </div>
            )}

            {/* Developer Notice */}
            <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/40 text-xs leading-relaxed text-purple-200">
              <p className="font-bold mb-1 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-purple-400" /> Developer Notes & API Customization Area:
              </p>
              <p>
                {config?.developerNote || "Configure custom YouTube Data API v3 keys, Webhooks, and custom prompt presets here."}
              </p>
            </div>

            {/* Code Snippet for Devs */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
                  Raw Endpoint Invocation Example
                </label>
                <button
                  onClick={copySnippet}
                  className="text-xs text-purple-400 hover:underline flex items-center gap-1 font-mono"
                >
                  <Copy className="w-3 h-3" /> {copied ? "Copied!" : "Copy Code"}
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {sampleSnippet}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl bg-purple-900 hover:bg-purple-800 text-purple-100 font-bold text-xs uppercase tracking-wider"
              >
                Close Dev Portal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
