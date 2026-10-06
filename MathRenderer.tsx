import React from "react";

interface MathRendererProps {
  latex: string;
  className?: string;
}

// Lightweight formula display: turns common LaTeX (and plain-text formulas)
// into readable unicode without shipping a full math library to phones.

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "n": "ⁿ", "x": "ˣ", "(": "⁽", ")": "⁾",
};
const SUBSCRIPT: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "x": "ₓ", "a": "ₐ", "e": "ₑ", "o": "ₒ", "i": "ᵢ", "r": "ᵣ", "n": "ₙ", "k": "ₖ", "m": "ₘ", "p": "ₚ", "s": "ₛ", "t": "ₜ",
};

const SYMBOLS: Array<[RegExp, string]> = [
  [/\\left|\\right/g, ""],
  [/\\varepsilon/g, "ε"], [/\\epsilon/g, "ε"], [/\\alpha/g, "α"], [/\\beta/g, "β"], [/\\gamma/g, "γ"],
  [/\\Delta/g, "Δ"], [/\\delta/g, "δ"], [/\\theta/g, "θ"], [/\\lambda/g, "λ"], [/\\mu/g, "μ"],
  [/\\pi/g, "π"], [/\\rho/g, "ρ"], [/\\sigma/g, "σ"], [/\\Sigma/g, "Σ"], [/\\omega/g, "ω"], [/\\Omega/g, "Ω"],
  [/\\Psi/g, "Ψ"], [/\\psi/g, "ψ"], [/\\phi/g, "φ"], [/\\eta/g, "η"], [/\\tau/g, "τ"],
  [/\\cdot/g, "·"], [/\\times/g, "×"], [/\\div/g, "÷"], [/\\pm/g, "±"], [/\\approx/g, "≈"], [/\\neq/g, "≠"],
  [/\\leq?/g, "≤"], [/\\geq?/g, "≥"], [/\\infty/g, "∞"], [/\\rightarrow|\\to/g, "→"], [/\\propto/g, "∝"],
  [/\\int/g, "∫"], [/\\sum/g, "Σ"], [/\\partial/g, "∂"], [/\\%/g, "%"], [/\\,|\\;|\\!/g, " "], [/\\qquad|\\quad/g, "  "],
];

function mapChars(s: string, table: Record<string, string>): string | null {
  let out = "";
  for (const ch of s) {
    if (!table[ch]) return null;
    out += table[ch];
  }
  return out;
}

// \text{abc}, \mathrm{abc} -> abc (done up front so fractions containing
// \text{...} still have simple enough nesting to be recognised)
const TEXT_RE = /\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g;

function clean(input: string): string {
  let s = input.replace(TEXT_RE, "$1");
  // \sqrt{x} -> √(x)
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
  for (const [re, rep] of SYMBOLS) s = s.replace(re, rep);
  // ^{...} / ^x and _{...} / _x -> unicode when possible, else readable fallback
  // Single-char forms only when not followed by more letters, so "F_net" or
  // "x^abc" stay readable instead of becoming "Fₙet".
  s = s.replace(/\^\{([^{}]*)\}|\^(-?[0-9]+|[A-Za-z])(?![A-Za-z])/g, (_m, a, b) => {
    const v: string = a ?? b;
    return mapChars(v, SUPERSCRIPT) ?? (/^\(.*\)$/.test(v) ? `^${v}` : `^(${v})`);
  });
  s = s.replace(/_\{([^{}]*)\}|_([0-9]+|[a-z])(?![A-Za-z])/g, (_m, a, b) => {
    const v: string = a ?? b;
    const mapped = /[A-Z]/.test(v) ? null : mapChars(v, SUBSCRIPT);
    return mapped ?? `_${v}`;
  });
  // Keep function names (\sin -> sin), then remove any leftover commands/braces
  s = s.replace(/\\(sin|cos|tan|cot|sec|csc|log|ln|exp|lim|max|min)(?![a-zA-Z])/g, "$1");
  s = s.replace(/\\[a-zA-Z]+/g, "").replace(/[{}]/g, "").replace(/\\/g, "");
  return s.replace(/\s{2,}/g, " ").trim();
}

// Find a top-level \frac{..}{..} allowing one level of nested braces.
const FRAC_RE = /\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/;

function renderExpr(latex: string, key: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let rest = latex;
  let i = 0;
  while (rest) {
    const m = rest.match(FRAC_RE);
    if (!m || m.index === undefined) {
      const text = clean(rest);
      if (text) nodes.push(<span key={`${key}-t${i}`}>{text}</span>);
      break;
    }
    const before = clean(rest.slice(0, m.index));
    if (before) nodes.push(<span key={`${key}-t${i}`} className="mx-0.5">{before}</span>);
    nodes.push(
      <span key={`${key}-f${i}`} className="inline-flex flex-col items-center justify-center align-middle mx-1">
        <span className="border-b border-current px-1.5 text-center leading-tight pb-0.5">{renderExpr(m[1], `${key}-n${i}`)}</span>
        <span className="px-1.5 text-center leading-tight pt-0.5">{renderExpr(m[2], `${key}-d${i}`)}</span>
      </span>
    );
    rest = rest.slice(m.index + m[0].length);
    i++;
  }
  return nodes;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ latex, className = "" }) => {
  if (!latex) return null;
  return (
    <div className={`inline-flex items-center justify-center flex-wrap gap-0.5 font-mono font-bold text-fuchsia-300 ${className}`}>
      {renderExpr(latex.replace(TEXT_RE, "$1"), "m")}
    </div>
  );
};
