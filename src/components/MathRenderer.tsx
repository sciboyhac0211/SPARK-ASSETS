import React from "react";

interface MathRendererProps {
  latex: string;
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ latex, className = "" }) => {
  if (!latex) return null;

  // Clean common LaTeX symbols into clean unicode characters
  const cleanSymbol = (str: string) => {
    return str
      .replace(/\\varepsilon_0/g, "ε₀")
      .replace(/\\varepsilon/g, "ε")
      .replace(/\\alpha/g, "α")
      .replace(/\\beta/g, "β")
      .replace(/\\gamma/g, "γ")
      .replace(/\\delta/g, "δ")
      .replace(/\\Delta/g, "Δ")
      .replace(/\\theta/g, "θ")
      .replace(/\\lambda/g, "λ")
      .replace(/\\mu/g, "μ")
      .replace(/\\pi/g, "π")
      .replace(/\\sigma/g, "σ")
      .replace(/\\omega/g, "ω")
      .replace(/\\Omega/g, "Ω")
      .replace(/\\cdot/g, " · ")
      .replace(/\\times/g, " × ")
      .replace(/\\pm/g, " ± ")
      .replace(/\\approx/g, " ≈ ")
      .replace(/\\neq/g, " ≠ ")
      .replace(/\\leq/g, " ≤ ")
      .replace(/\\geq/g, " ≥ ")
      .replace(/_0/g, "₀")
      .replace(/_1/g, "₁")
      .replace(/_2/g, "₂")
      .replace(/_3/g, "₃")
      .replace(/_x/g, "ₓ")
      .replace(/_y/g, "ᵧ")
      .replace(/\^2/g, "²")
      .replace(/\^3/g, "³")
      .replace(/\^n/g, "ⁿ")
      .replace(/\\/g, ""); // strip remaining backslashes
  };

  // Check if string contains fraction \frac{num}{den}
  const fracRegex = /\\frac\{([^}]+)\}\{([^}]+)\}/g;
  const hasFrac = fracRegex.test(latex);

  if (hasFrac) {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    const regex = /\\frac\{([^}]+)\}\{([^}]+)\}/g;
    let match;

    while ((match = regex.exec(latex)) !== null) {
      if (match.index > lastIndex) {
        const textBefore = latex.substring(lastIndex, match.index);
        parts.push(
          <span key={`text-${lastIndex}`} className="mx-1">
            {cleanSymbol(textBefore)}
          </span>
        );
      }

      const num = match[1];
      const den = match[2];

      parts.push(
        <span key={`frac-${match.index}`} className="inline-flex flex-col items-center justify-center align-middle mx-1 font-serif">
          <span className="border-b border-fuchsia-400/80 px-1.5 text-center leading-tight pb-0.5 text-fuchsia-200">
            {cleanSymbol(num)}
          </span>
          <span className="px-1.5 text-center leading-tight pt-0.5 text-fuchsia-200">
            {cleanSymbol(den)}
          </span>
        </span>
      );

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < latex.length) {
      parts.push(
        <span key={`text-${lastIndex}`} className="mx-1">
          {cleanSymbol(latex.substring(lastIndex))}
        </span>
      );
    }

    return (
      <div className={`inline-flex items-center justify-center flex-wrap gap-0.5 font-mono text-fuchsia-300 ${className}`}>
        {parts}
      </div>
    );
  }

  // Handle square root \sqrt{expr}
  const sqrtRegex = /\\sqrt\{([^}]+)\}/g;
  if (sqrtRegex.test(latex)) {
    const formattedWithSqrt = latex.replace(sqrtRegex, "√($1)");
    return (
      <div className={`inline-flex items-center justify-center font-mono text-fuchsia-300 ${className}`}>
        {cleanSymbol(formattedWithSqrt)}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center font-mono text-fuchsia-300 ${className}`}>
      {cleanSymbol(latex)}
    </div>
  );
};
