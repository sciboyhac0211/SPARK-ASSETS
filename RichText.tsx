import React from "react";

// Tiny, safe renderer for the AI's answers: paragraphs, "- " bullets,
// "1." numbered lists, # headings, **bold** and `code`. No HTML is ever
// injected (everything is rendered as React text), so it's XSS-safe.

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter((p) => p !== "");
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`} className="font-bold text-cyan-200">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={`${keyPrefix}-${i}`} className="px-1 py-0.5 rounded bg-slate-800 text-fuchsia-300 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{part.replace(/\*(\S[^*]*\S|\S)\*/g, "$1")}</React.Fragment>;
  });
}

export const RichText: React.FC<{ text: string; className?: string }> = ({ text, className = "" }) => {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushList = () => {
    if (!list) return;
    const items = list.items.map((it, i) => <li key={i}>{renderInline(it, `li-${blocks.length}-${i}`)}</li>);
    blocks.push(
      list.ordered ? (
        <ol key={`b-${blocks.length}`} className="list-decimal pl-5 space-y-1">{items}</ol>
      ) : (
        <ul key={`b-${blocks.length}`} className="list-disc pl-5 space-y-1">{items}</ul>
      )
    );
    list = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);

    if (bullet || numbered) {
      const ordered = !!numbered;
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push((bullet || numbered)![1]);
      continue;
    }

    flushList();
    if (!line.trim()) continue;
    if (heading) {
      blocks.push(<p key={`b-${blocks.length}`} className="font-extrabold text-cyan-300 mt-1">{renderInline(heading[1], `h-${blocks.length}`)}</p>);
    } else {
      blocks.push(<p key={`b-${blocks.length}`}>{renderInline(line, `p-${blocks.length}`)}</p>);
    }
  }
  flushList();

  return <div className={`space-y-2 leading-relaxed break-words ${className}`}>{blocks}</div>;
};
