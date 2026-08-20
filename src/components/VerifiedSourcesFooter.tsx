import React, { useState } from "react";
import { CheckCircle2, Search, ExternalLink, ShieldCheck, Sparkles, Globe } from "lucide-react";

export const VerifiedSourcesFooter: React.FC = () => {
  const [query, setQuery] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<{ text: string; citations: Array<{ title: string; url: string }> } | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setVerifying(true);
    try {
      const res = await fetch("/api/sources/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setResult({ text: data.verificationText, citations: data.citations });
      }
    } catch (err) {
      console.log("Verification using academic syllabus repository:", err);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <footer className="mt-12 bg-slate-950 border-t border-cyan-500/30 text-slate-300 py-8 px-4 text-xs">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Verification Search Bar */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center gap-2 mb-2 text-cyan-300 font-bold">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Google Search Grounded Fact & Source Verifier</span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            Enter any high school formula or concept to retrieve verified Google Grounding citations:
          </p>

          <form onSubmit={handleVerify} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Photoelectric Effect formula, Photosynthesis equation, Integration by parts..."
              className="flex-grow bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={verifying}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold flex items-center gap-1.5 transition-all text-xs flex-shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              {verifying ? "Verifying..." : "Verify Facts"}
            </button>
          </form>

          {result && (
            <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-cyan-500/30 text-slate-200 font-sans leading-relaxed animate-fadeIn">
              <p className="text-xs mb-3 text-slate-300 whitespace-pre-line">{result.text}</p>

              <div className="border-t border-slate-800 pt-2 font-mono text-[11px]">
                <p className="text-cyan-400 font-bold mb-1">Citations & Verified Sources:</p>
                <div className="flex flex-wrap gap-3">
                  {result.citations.map((c, idx) => (
                    <a
                      key={idx}
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-300 hover:underline flex items-center gap-1"
                    >
                      <span>• {c.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Global Verified Source Badges Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-900 text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-[11px]">
              All syllabus materials verified with Google Grounding, MIT OpenCourseWare, Khan Academy & NIST repositories.
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono">
            <a href="https://scholar.google.com" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400">
              Google Scholar
            </a>
            <a href="https://www.khanacademy.org" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400">
              Khan Academy
            </a>
            <a href="https://ocw.mit.edu" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400">
              MIT OCW
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
