// Shared fallback data + helpers used by every /api/* serverless function.
// Vercel deploys each file in /api as its own isolated function, so this
// module is imported (not copy-pasted) by every route — one source of truth.

import { GoogleGenAI, Type } from "@google/genai";

// Reusable Gemini client. Vercel functions are stateless per-invocation,
// so we just construct a fresh client each call — it's cheap.
export function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

// Central place to change the model. gemini-2.5-flash is the current
// stable, free-tier-eligible model as of mid-2026 (GA until Oct 16 2026).
// If Google deprecates it, this is the only line you need to change.
export const GEMINI_MODEL = "gemini-2.5-flash";

export function normalizeSubject(s: string): string {
  if (!s) return "Physics";
  const lower = s.toLowerCase();
  if (lower.includes("chem")) return "Chemistry";
  if (lower.includes("math")) return "Mathematics";
  if (lower.includes("bio")) return "Biology";
  if (lower.includes("comp") || lower.includes("cs")) return "Computer Science";
  if (lower.includes("econ")) return "Economics";
  return "Physics";
}

// Re-exported so route files don't need a second import from @google/genai.
export { Type };

// Gemini occasionally generates quiz/formula options that are duplicates of
// each other (e.g. two "0.25 M" choices) — treat that as a bad AI response
// and fall back to the curated bank rather than showing a broken question.
export function hasDuplicateOptions(options: unknown): boolean {
  if (!Array.isArray(options)) return true;
  const normalized = options.map((o) => String(o).trim().toLowerCase());
  return new Set(normalized).size !== normalized.length;
}


export function cleanAndParseJSON(rawText: string) {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }
  cleaned = cleaned.trim();
  try {
    return JSON.parse(cleaned);
  } catch (firstErr) {
    // Match first enclosed array or object if surrounded by markdown or extra text
    const jsonMatch = cleaned.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (secondErr) {
        throw firstErr;
      }
    }
    throw firstErr;
  }
}

export const REELS_LIBRARY: Record<string, Array<{ id: string; youtubeId: string; title: string; subject: string; topic: string; board: string; duration: string; concept: string; source: { title: string; url: string }; microQuiz: { question: string; options: string[]; answerIndex: number; explanation: string } }>> = {
  Physics: [
    {
      id: "phy-1",
      youtubeId: "bHIhgxav9LY",
      title: "Newton's Second Law & Net Force Dynamics",
      subject: "Physics",
      topic: "Laws of Motion",
      board: "CBSE / AP Physics / IB",
      duration: "0:58",
      concept: "F_net = m * a. Force is directly proportional to acceleration and mass. If mass doubles while force remains constant, acceleration is halved.",
      source: { title: "Khan Academy Physics - Newton's Laws", url: "https://www.khanacademy.org/science/physics/forces-newtons-laws" },
      microQuiz: {
        question: "If a net force of 20N is applied to a 4kg object, what is its acceleration?",
        options: ["2 m/s²", "5 m/s²", "10 m/s²", "80 m/s²"],
        answerIndex: 1,
        explanation: "Acceleration a = F / m = 20N / 4kg = 5 m/s²."
      }
    },
    {
      id: "phy-2",
      youtubeId: "kKKM8Y-u7ds",
      title: "Snell's Law & Refraction of Light",
      subject: "Physics",
      topic: "Optics",
      board: "IB / ICSE / AP Physics",
      duration: "0:45",
      concept: "n1 * sin(θ1) = n2 * sin(θ2). When light enters a denser medium (higher refractive index n), it bends towards the normal because its velocity decreases.",
      source: { title: "HyperPhysics - Refraction & Snell's Law", url: "http://hyperphysics.phy-astr.gsu.edu/hbase/geoopt/refr.html" },
      microQuiz: {
        question: "When light travels from air (n=1.0) into glass (n=1.5), what happens to the angle relative to the normal?",
        options: ["It increases", "It decreases (bends toward normal)", "It stays identical", "It turns 180 degrees"],
        answerIndex: 1,
        explanation: "As n increases, sin(θ) decreases, causing θ to bend closer to the normal line."
      }
    },
    {
      id: "phy-3",
      youtubeId: "pW_e2P91M",
      title: "Work-Energy Theorem & Kinetic Energy",
      subject: "Physics",
      topic: "Work & Energy",
      board: "All High School Boards",
      duration: "0:50",
      concept: "Work done W = ΔKE = 1/2 * m * (v_f² - v_i²). Doubling velocity quadruples kinetic energy because velocity is squared!",
      source: { title: "MIT OpenCourseWare - Mechanics", url: "https://ocw.mit.edu/courses/physics/" },
      microQuiz: {
        question: "If the velocity of an object triples, by what factor does its Kinetic Energy increase?",
        options: ["3x", "6x", "9x", "27x"],
        answerIndex: 2,
        explanation: "Kinetic energy depends on v squared (v²). (3)² = 9 times."
      }
    },
    {
      id: "phy-4",
      youtubeId: "EK32joSriHI",
      title: "Coulomb's Law & Electrostatic Force",
      subject: "Physics",
      topic: "Electrostatics",
      board: "CBSE / IB / A-Levels",
      duration: "0:52",
      concept: "F = k * |q1 * q2| / r². Electrostatic force follows an inverse-square law with respect to distance r.",
      source: { title: "Physics Classroom - Electrostatics", url: "https://www.physicsclassroom.com/class/estatics" },
      microQuiz: {
        question: "If the distance r between two charged point particles is halved, the electrostatic force becomes:",
        options: ["Half as strong", "Twice as strong", "4 times stronger", "8 times stronger"],
        answerIndex: 2,
        explanation: "Inversely proportional to r²: 1 / (1/2)² = 4 times stronger."
      }
    }
  ],
  Chemistry: [
    {
      id: "chem-1",
      youtubeId: "0RRVV4Diomg",
      title: "Ideal Gas Law: PV = nRT Demystified",
      subject: "Chemistry",
      topic: "States of Matter",
      board: "CBSE / AP / IB Chemistry",
      duration: "0:52",
      concept: "Pressure, Volume, moles, and Temperature are linked by R (8.314 J/mol·K). At constant temperature and volume, doubling gas moles doubles pressure.",
      source: { title: "NIST Chemistry WebBook", url: "https://webbook.nist.gov/chemistry/" },
      microQuiz: {
        question: "In PV=nRT, what happens to Pressure if Volume is halved while T and n remain constant?",
        options: ["Pressure is halved", "Pressure doubles", "Pressure quadruples", "No change"],
        answerIndex: 1,
        explanation: "P = nRT / V. Inversely proportional! Halving V doubles P."
      }
    },
    {
      id: "chem-2",
      youtubeId: "ANi709MYn4E",
      title: "Electronegativity & Periodic Trends",
      subject: "Chemistry",
      topic: "Periodic Table",
      board: "ICSE / GCSE / CBSE",
      duration: "0:48",
      concept: "Electronegativity increases across a period (left to right) and decreases down a group. Fluorine is the most electronegative element (3.98 Pauling scale).",
      source: { title: "RSC Periodic Table", url: "https://www.rsc.org/periodic-table/" },
      microQuiz: {
        question: "Which element on the periodic table exhibits the highest Pauling electronegativity?",
        options: ["Sodium (Na)", "Chlorine (Cl)", "Fluorine (F)", "Francium (Fr)"],
        answerIndex: 2,
        explanation: "Fluorine (F) sits at the top right of the periodic table and attracts bonding electrons most strongly."
      }
    },
    {
      id: "chem-3",
      youtubeId: "bHIhgxav9LY",
      title: "Chemical Equilibrium & Le Chatelier's Principle",
      subject: "Chemistry",
      topic: "Physical Chemistry",
      board: "CBSE / AP / IB Chemistry",
      duration: "0:54",
      concept: "When a dynamic equilibrium system is disturbed by changes in concentration, temperature, or pressure, the system shifts to counteract the disturbance.",
      source: { title: "LibreTexts Chemistry - Equilibrium", url: "https://chem.libretexts.org/" },
      microQuiz: {
        question: "For an exothermic reaction at equilibrium, increasing system temperature causes the equilibrium position to:",
        options: ["Shift right toward products", "Shift left toward reactants", "Remain unchanged", "Stop the reaction entirely"],
        answerIndex: 1,
        explanation: "Exothermic reactions release heat (heat is a product). Raising T shifts equilibrium left to absorb excess heat."
      }
    },
    {
      id: "chem-4",
      youtubeId: "00jbG_cfguQ",
      title: "Molarity & Solution Stoichiometry",
      subject: "Chemistry",
      topic: "Solutions & Stoichiometry",
      board: "All High School Chemistry",
      duration: "0:46",
      concept: "Molarity M = moles of solute / Volume of solution in Liters. Dilution equation: M1 * V1 = M2 * V2.",
      source: { title: "PubChem Educational Resources", url: "https://pubchem.ncbi.nlm.nih.gov/" },
      microQuiz: {
        question: "How many moles of NaCl are present in 500 mL of a 2.0 M NaCl aqueous solution?",
        options: ["0.5 moles", "1.0 mole", "2.0 moles", "4.0 moles"],
        answerIndex: 1,
        explanation: "Moles = Molarity * Volume (L) = 2.0 M * 0.5 L = 1.0 mole."
      }
    }
  ],
  Mathematics: [
    {
      id: "math-1",
      youtubeId: "WUvTyaaNkzM",
      title: "The Power Rule in Calculus Derivatives",
      subject: "Mathematics",
      topic: "Calculus",
      board: "AP Calculus / CBSE / A-Levels",
      duration: "0:55",
      concept: "d/dx(x^n) = n * x^(n-1). For f(x) = 5x³, the derivative is 5 * 3 * x² = 15x².",
      source: { title: "Paul's Online Math Notes - Derivatives", url: "https://tutorial.math.lamar.edu/Classes/CalcI/PowerRule.aspx" },
      microQuiz: {
        question: "What is the derivative of f(x) = 4x^4 - 2x + 7?",
        options: ["16x³ - 2", "16x^4 - 2", "4x³ - 2x", "16x³ + 7"],
        answerIndex: 0,
        explanation: "d/dx(4x^4) = 16x³, d/dx(-2x) = -2, d/dx(7) = 0."
      }
    },
    {
      id: "math-2",
      youtubeId: "EK32joSriHI",
      title: "Trigonometric Ratios & Unit Circle",
      subject: "Mathematics",
      topic: "Trigonometry",
      board: "All Boards",
      duration: "0:42",
      concept: "sin²(θ) + cos²(θ) = 1. On the unit circle, x = cos(θ) and y = sin(θ).",
      source: { title: "Wolfram MathWorld - Trigonometric Identities", url: "https://mathworld.wolfram.com/TrigonometricIdentities.html" },
      microQuiz: {
        question: "If sin(θ) = 0.6 in quadrant I, what is cos(θ)?",
        options: ["0.4", "0.8", "0.75", "1.0"],
        answerIndex: 1,
        explanation: "cos(θ) = √(1 - sin²θ) = √(1 - 0.36) = √0.64 = 0.8."
      }
    },
    {
      id: "math-3",
      youtubeId: "kKKM8Y-u7ds",
      title: "The Quadratic Formula & Discriminant Analysis",
      subject: "Mathematics",
      topic: "Algebra & Polynomials",
      board: "CBSE / ICSE / SAT Math",
      duration: "0:50",
      concept: "x = (-b ± √(b² - 4ac)) / (2a). The discriminant Δ = b² - 4ac determines roots: Δ > 0 (2 real), Δ = 0 (1 real), Δ < 0 (2 complex).",
      source: { title: "Khan Academy Algebra - Quadratics", url: "https://www.khanacademy.org/math/algebra" },
      microQuiz: {
        question: "For quadratic equation x² - 6x + 9 = 0, what is the value of discriminant Δ?",
        options: ["-18", "0 (One repeated real root)", "36", "18"],
        answerIndex: 1,
        explanation: "Δ = (-6)² - 4(1)(9) = 36 - 36 = 0."
      }
    },
    {
      id: "math-4",
      youtubeId: "pW_e2P91M",
      title: "Probability & Bayes' Theorem Essentials",
      subject: "Mathematics",
      topic: "Probability & Statistics",
      board: "AP Statistics / IB Math / CBSE",
      duration: "0:48",
      concept: "P(A|B) = [P(B|A) * P(A)] / P(B). Bayes' theorem calculates conditional probability updated with new evidence.",
      source: { title: "StatQuest - Probability Foundations", url: "https://statquest.org" },
      microQuiz: {
        question: "If two events A and B are independent, P(A and B) equals:",
        options: ["P(A) + P(B)", "P(A) * P(B)", "P(A) / P(B)", "P(A) - P(B)"],
        answerIndex: 1,
        explanation: "By definition of independent events, joint probability P(A ∩ B) = P(A) * P(B)."
      }
    }
  ],
  Biology: [
    {
      id: "bio-1",
      youtubeId: "00jbG_cfguQ",
      title: "Mitosis vs Meiosis Cell Division",
      subject: "Biology",
      topic: "Cell Biology",
      board: "CBSE / IB / AP Biology",
      duration: "0:56",
      concept: "Mitosis creates 2 identical diploid daughter cells for growth and repair. Meiosis produces 4 genetically unique haploid gametes with crossing-over recombination.",
      source: { title: "Nature Education - Cell Division", url: "https://www.nature.com/scitable/topic/cell-division-14120140/" },
      microQuiz: {
        question: "How many daughter cells are produced in Meiosis, and what is their ploidy?",
        options: ["2 Diploid cells", "4 Haploid cells", "4 Diploid cells", "2 Haploid cells"],
        answerIndex: 1,
        explanation: "Meiosis undergoes two division cycles to produce 4 non-identical haploid gametes."
      }
    },
    {
      id: "bio-2",
      youtubeId: "ANi709MYn4E",
      title: "DNA Replication & Double Helix Structure",
      subject: "Biology",
      topic: "Molecular Genetics",
      board: "CBSE / IB / AP Biology",
      duration: "0:51",
      concept: "DNA replication is semi-conservative. DNA Polymerase synthesizes new complementary strands 5' to 3' using Adenine-Thymine (2 H-bonds) and Guanine-Cytosine (3 H-bonds) pairing.",
      source: { title: "NIH National Human Genome Research Institute", url: "https://www.genome.gov" },
      microQuiz: {
        question: "Which enzyme is responsible for unwinding the DNA double helix during replication?",
        options: ["DNA Polymerase", "DNA Helicase", "DNA Ligase", "RNA Primase"],
        answerIndex: 1,
        explanation: "Helicase breaks the hydrogen bonds between base pairs to open the replication fork."
      }
    },
    {
      id: "bio-3",
      youtubeId: "0RRVV4Diomg",
      title: "Photosynthesis: Light-Dependent Reactions & Calvin Cycle",
      subject: "Biology",
      topic: "Plant Physiology",
      board: "ICSE / CBSE / IB Biology",
      duration: "0:54",
      concept: "Light reactions occur in thylakoid membranes generating ATP and NADPH. The Calvin cycle occurs in the stroma using RuBisCO to fix CO2 into G3P sugars.",
      source: { title: "Britannica Science - Photosynthesis", url: "https://www.britannica.com/science/photosynthesis" },
      microQuiz: {
        question: "Where do the light-dependent reactions of photosynthesis take place in plant cells?",
        options: ["Stroma", "Thylakoid Membrane", "Outer Chloroplast Membrane", "Mitochondrial Matrix"],
        answerIndex: 1,
        explanation: "Chlorophyll pigments embedded in thylakoid membranes capture photons to drive light reactions."
      }
    }
  ],
  "Computer Science": [
    {
      id: "cs-1",
      youtubeId: "WUvTyaaNkzM",
      title: "Big O Notation & Algorithm Complexity",
      subject: "Computer Science",
      topic: "Data Structures & Algorithms",
      board: "AP CS / CBSE / A-Levels",
      duration: "0:52",
      concept: "Big O notation measures asymptotic upper bound time and space complexity. Binary search runs in O(log n) time whereas linear search takes O(n).",
      source: { title: "MIT OCW Introduction to Computer Science", url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/" },
      microQuiz: {
        question: "What is the worst-case time complexity of Binary Search on a sorted array of length n?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
        answerIndex: 1,
        explanation: "Binary search repeatedly halves the search space, yielding O(log n) steps."
      }
    },
    {
      id: "cs-2",
      youtubeId: "bHIhgxav9LY",
      title: "Recursion & Call Stack Dynamics",
      subject: "Computer Science",
      topic: "Programming Fundamentals",
      board: "AP CS A / CBSE Class 12 CS",
      duration: "0:49",
      concept: "A recursive function calls itself until reaching a base condition. Each call pushes a new stack frame onto the runtime call stack.",
      source: { title: "GeeksforGeeks - Recursion Data Structure", url: "https://www.geeksforgeeks.org/recursion/" },
      microQuiz: {
        question: "What happens if a recursive function lacks a base case condition?",
        options: ["Runs in O(1) time", "Executes once and returns null", "Causes a StackOverflowError", "Compiles with warning"],
        answerIndex: 2,
        explanation: "Without a base case, calls repeat endlessly until available call stack memory is depleted (Stack Overflow)."
      }
    },
    {
      id: "cs-3",
      youtubeId: "EK32joSriHI",
      title: "Object-Oriented Programming: Encapsulation & Polymorphism",
      subject: "Computer Science",
      topic: "Software Paradigms",
      board: "CBSE / IB Computer Science",
      duration: "0:53",
      concept: "Encapsulation restricts direct state access via private fields and getters/setters. Polymorphism enables sub-classes to override parent class methods dynamically.",
      source: { title: "Oracle Java Documentation - OOP Principles", url: "https://docs.oracle.com/javase/tutorial/java/concepts/" },
      microQuiz: {
        question: "Which OOP concept involves bundling data fields and method logic within a single class while hiding implementation details?",
        options: ["Inheritance", "Abstraction", "Encapsulation", "Polymorphism"],
        answerIndex: 2,
        explanation: "Encapsulation protects object state from unauthorized external mutation."
      }
    }
  ],
  Economics: [
    {
      id: "econ-1",
      youtubeId: "ANi709MYn4E",
      title: "Law of Demand & Price Elasticity",
      subject: "Economics",
      topic: "Microeconomics",
      board: "CBSE / IB Economics / AP Micro",
      duration: "0:50",
      concept: "The Law of Demand states that as price decreases, quantity demanded increases. Elasticity measures responsiveness: % change in Q / % change in P.",
      source: { title: "Investopedia - Price Elasticity of Demand", url: "https://www.investopedia.com/terms/p/priceelasticity.asp" },
      microQuiz: {
        question: "If a 10% price drop results in a 20% increase in quantity demanded, what is the price elasticity?",
        options: ["0.5 (Inelastic)", "1.0 (Unitary)", "2.0 (Elastic)", "20 (Infinite)"],
        answerIndex: 2,
        explanation: "Elasticity = %ΔQd / %ΔP = 20% / 10% = 2.0 (Elastic > 1)."
      }
    },
    {
      id: "econ-2",
      youtubeId: "0RRVV4Diomg",
      title: "Gross Domestic Product (GDP) & National Income",
      subject: "Economics",
      topic: "Macroeconomics",
      board: "CBSE / IB / AP Macro",
      duration: "0:52",
      concept: "GDP = C + I + G + (X - M). Measures total monetary value of finished goods and services produced within a nation in a given timeframe.",
      source: { title: "World Bank Open Data - GDP", url: "https://data.worldbank.org" },
      microQuiz: {
        question: "In the expenditure approach formula GDP = C + I + G + (X - M), what does 'G' represent?",
        options: ["Gross Savings", "Government Expenditure", "Global Exports", "Gain on Investments"],
        answerIndex: 1,
        explanation: "G accounts for all government spending on public goods, defense, infrastructure, and services."
      }
    }
  ]
};

export const FORMULA_BANK: Record<string, Array<any>> = {
      Physics: [
        {
          id: "f-phys-1",
          formulaName: "Coulomb's Law",
          formulaLatex: "F = k * (|q1 * q2|) / r²",
          problemStatement: "Two point charges of +2 μC and +4 μC are separated by a distance of 0.2 meters in vacuum (k = 8.99 × 10⁹ N·m²/C²). Calculate the electrostatic force between them.",
          variablesGiven: { q1: "2 × 10⁻⁶ C", q2: "4 × 10⁻⁶ C", r: "0.2 m", k: "8.99 × 10⁹ N·m²/C²" },
          targetVariable: "F (Force)",
          options: ["1.80 N", "3.60 N", "0.90 N", "7.19 N"],
          correctIndex: 0,
          stepByStepSolution: "1) Convert charges: q1=2e-6 C, q2=4e-6 C.\n2) Apply formula: F = (8.99e9 * 2e-6 * 4e-6) / (0.2)².\n3) Numerator = 0.07192. Denominator = 0.04.\n4) F = 0.07192 / 0.04 = 1.798 N ≈ 1.80 N.",
          verifiedSource: { title: "NIST Reference on Fundamental Physical Constants", url: "https://physics.nist.gov/cuu/Constants/" }
        },
        {
          id: "f-phys-2",
          formulaName: "Ohm's Law & Electrical Power",
          formulaLatex: "P = V * I = I² * R",
          problemStatement: "A resistor with R = 10 Ω carries a current of I = 3 A. What is the electric power dissipated in the resistor?",
          variablesGiven: { R: "10 Ω", I: "3 A" },
          targetVariable: "P (Power in Watts)",
          options: ["30 W", "90 W", "300 W", "9 W"],
          correctIndex: 1,
          stepByStepSolution: "1) P = I² * R.\n2) P = (3)² * 10 = 9 * 10 = 90 W.",
          verifiedSource: { title: "HyperPhysics - Electrical Power", url: "http://hyperphysics.phy-astr.gsu.edu/hbase/electric/elepow.html" }
        }
      ],
      Chemistry: [
        {
          id: "f-chem-1",
          formulaName: "Ideal Gas Law",
          formulaLatex: "P * V = n * R * T",
          problemStatement: "Find the volume (V) occupied by 2 moles of an ideal gas at a pressure of 1 atm and a temperature of 300 K. (R = 0.0821 L·atm/(mol·K)).",
          variablesGiven: { n: "2 moles", P: "1 atm", T: "300 K", R: "0.0821 L·atm/(mol·K)" },
          targetVariable: "V (Volume in Liters)",
          options: ["24.63 L", "49.26 L", "12.31 L", "98.52 L"],
          correctIndex: 1,
          stepByStepSolution: "1) V = (n * R * T) / P.\n2) V = (2 * 0.0821 * 300) / 1.\n3) V = 49.26 Liters.",
          verifiedSource: { title: "LibreTexts Chemistry - Ideal Gas Law", url: "https://chem.libretexts.org/" }
        },
        {
          id: "f-chem-2",
          formulaName: "Molarity Equation",
          formulaLatex: "M = moles of solute / Volume of solution (L)",
          problemStatement: "Calculate the molarity of a solution formed by dissolving 0.5 moles of NaCl in 250 mL of water.",
          variablesGiven: { moles: "0.5 mol", Volume: "250 mL = 0.25 L" },
          targetVariable: "M (Molarity in mol/L)",
          options: ["0.2 M", "1.0 M", "2.0 M", "0.5 M"],
          correctIndex: 2,
          stepByStepSolution: "1) Convert volume: 250 mL = 0.25 L.\n2) M = 0.5 / 0.25 = 2.0 M.",
          verifiedSource: { title: "IUPAC Gold Book - Solution Concentration", url: "https://goldbook.iupac.org/" }
        }
      ],
      Mathematics: [
        {
          id: "f-math-1",
          formulaName: "Quadratic Formula Roots",
          formulaLatex: "x = (-b ± √(b² - 4ac)) / (2a)",
          problemStatement: "Solve for x in the equation: 2x² - 8x + 6 = 0.",
          variablesGiven: { a: "2", b: "-8", c: "6" },
          targetVariable: "x (Roots)",
          options: ["x = 1 and x = 3", "x = 2 and x = 4", "x = -1 and x = -3", "x = 0 and x = 6"],
          correctIndex: 0,
          stepByStepSolution: "1) Calculate Discriminant Δ = b² - 4ac = (-8)² - 4(2)(6) = 64 - 48 = 16.\n2) √16 = 4.\n3) x = (8 ± 4) / 4.\n4) x1 = 12/4 = 3, x2 = 4/4 = 1.",
          verifiedSource: { title: "Wolfram MathWorld - Quadratic Formula", url: "https://mathworld.wolfram.com/QuadraticEquation.html" }
        },
        {
          id: "f-math-2",
          formulaName: "Compound Interest Formula",
          formulaLatex: "A = P * (1 + r/n)^(n*t)",
          problemStatement: "Calculate the total amount A after 2 years if $1,000 is invested at an annual interest rate of 10% compounded annually (n=1).",
          variablesGiven: { P: "$1,000", r: "0.10", n: "1", t: "2 years" },
          targetVariable: "A (Total Amount)",
          options: ["$1,100", "$1,200", "$1,210", "$1,250"],
          correctIndex: 2,
          stepByStepSolution: "1) A = 1000 * (1 + 0.10/1)^(1*2).\n2) A = 1000 * (1.10)² = 1000 * 1.21 = $1,210.",
          verifiedSource: { title: "Khan Academy - Compound Interest", url: "https://www.khanacademy.org/math/algebra" }
        }
      ],
      Biology: [
        {
          id: "f-bio-1",
          formulaName: "Hardy-Weinberg Equilibrium",
          formulaLatex: "p² + 2pq + q² = 1  (where p + q = 1)",
          problemStatement: "In a population in Hardy-Weinberg equilibrium, 16% of individuals exhibit a recessive trait (q² = 0.16). What is the frequency of heterozygous carriers (2pq)?",
          variablesGiven: { q2: "0.16" },
          targetVariable: "2pq (Heterozygous Frequency)",
          options: ["0.32", "0.48", "0.60", "0.84"],
          correctIndex: 1,
          stepByStepSolution: "1) q = √0.16 = 0.4.\n2) p = 1 - q = 1 - 0.4 = 0.6.\n3) 2pq = 2 * (0.6) * (0.4) = 0.48 (48%).",
          verifiedSource: { title: "Nature Education - Hardy-Weinberg Principle", url: "https://www.nature.com/scitable/definition/hardy-weinberg-equilibrium-137/" }
        },
        {
          id: "f-bio-2",
          formulaName: "Water Potential Equation",
          formulaLatex: "Ψ = Ψs + Ψp",
          problemStatement: "A plant cell has a solute potential (Ψs) of -0.7 MPa and a turgor pressure potential (Ψp) of +0.3 MPa. Calculate the total water potential (Ψ).",
          variablesGiven: { Ψs: "-0.7 MPa", Ψp: "+0.3 MPa" },
          targetVariable: "Ψ (Water Potential in MPa)",
          options: ["-1.0 MPa", "-0.4 MPa", "+0.4 MPa", "0.0 MPa"],
          correctIndex: 1,
          stepByStepSolution: "1) Ψ = Ψs + Ψp.\n2) Ψ = -0.7 + 0.3 = -0.4 MPa.",
          verifiedSource: { title: "NCBI Bookshelf - Plant Water Relations", url: "https://www.ncbi.nlm.nih.gov/books/" }
        }
      ],
      "Computer Science": [
        {
          id: "f-cs-1",
          formulaName: "Network Usable IP Host Formula",
          formulaLatex: "Usable Hosts = 2^(32 - CIDR) - 2",
          problemStatement: "How many usable host IP addresses are available in a subnet with a /28 mask (255.255.255.240)?",
          variablesGiven: { CIDR: "28" },
          targetVariable: "Usable Host Count",
          options: ["16", "14", "30", "64"],
          correctIndex: 1,
          stepByStepSolution: "1) Host bits = 32 - 28 = 4 bits.\n2) Total IP addresses = 2⁴ = 16.\n3) Subtract network ID & broadcast address: 16 - 2 = 14 usable host IPs.",
          verifiedSource: { title: "Cisco Networking Academy - IPv4 Subnetting", url: "https://www.netacad.com/" }
        },
        {
          id: "f-cs-2",
          formulaName: "Data Transfer Rate & Bandwidth Time",
          formulaLatex: "Time = Data Size (bits) / Bandwidth (bps)",
          problemStatement: "Calculate the theoretical time needed to transmit a 50 Megabyte file over a 100 Mbps broadband connection.",
          variablesGiven: { "Data Size": "50 MB = 400 Megabits", Bandwidth: "100 Mbps" },
          targetVariable: "Time in seconds",
          options: ["0.5 s", "2.0 s", "4.0 s", "8.0 s"],
          correctIndex: 2,
          stepByStepSolution: "1) Convert Megabytes to Megabits: 50 MB * 8 = 400 Mb.\n2) Time = 400 Mb / 100 Mbps = 4.0 seconds.",
          verifiedSource: { title: "IEEE Computer Society - Data Communications", url: "https://www.computer.org/" }
        }
      ],
      Economics: [
        {
          id: "f-econ-1",
          formulaName: "Price Elasticity of Demand (PED)",
          formulaLatex: "PED = (% Change in Qd) / (% Change in Price)",
          problemStatement: "If the price of a textbook drops by 10% and the quantity demanded increases by 25%, what is the Price Elasticity of Demand?",
          variablesGiven: { "% Change in Price": "-10%", "% Change in Qd": "+25%" },
          targetVariable: "PED (Magnitude)",
          options: ["0.4", "1.0", "2.5", "4.0"],
          correctIndex: 2,
          stepByStepSolution: "1) PED = 25% / 10% = 2.5.\n2) Since PED > 1, demand for the textbook is elastic.",
          verifiedSource: { title: "Investopedia - Price Elasticity of Demand", url: "https://www.investopedia.com/terms/p/priceelasticity.asp" }
        },
        {
          id: "f-econ-2",
          formulaName: "GDP Expenditure Approach",
          formulaLatex: "GDP = C + I + G + (X - M)",
          problemStatement: "Calculate GDP given: Consumption C = $500B, Investment I = $150B, Govt Spending G = $200B, Exports X = $80B, Imports M = $100B.",
          variablesGiven: { C: "$500B", I: "$150B", G: "$200B", X: "$80B", M: "$100B" },
          targetVariable: "GDP ($ in Billions)",
          options: ["$830B", "$850B", "$1,030B", "$730B"],
          correctIndex: 0,
          stepByStepSolution: "1) Net Exports (X - M) = 80 - 100 = -$20B.\n2) GDP = 500 + 150 + 200 + (-20) = $830 Billion.",
          verifiedSource: { title: "Bureau of Economic Analysis - GDP Concepts", url: "https://www.bea.gov/" }
        }
      ]
    };

export const EXPANDED_QUIZ_BANK: Record<string, Array<any>> = {
      Physics: [
        {
          id: `q-phys-1-${Date.now()}`,
          subject: "Physics",
          topic: "Thermodynamics",
          question: "Which thermodynamic law states that entropy of a pure crystalline substance approaches zero as temperature approaches 0 Kelvin?",
          options: ["Zeroth Law", "First Law", "Second Law", "Third Law"],
          answerIndex: 3,
          hint: "Think about the law that deals specifically with absolute zero temperature.",
          explanation: "The Third Law of Thermodynamics establishes that entropy vanishes at absolute zero (0 K) for a perfect crystal.",
          source: { title: "Encyclopaedia Britannica - Laws of Thermodynamics", url: "https://www.britannica.com/science/laws-of-thermodynamics" }
        },
        {
          id: `q-phys-2-${Date.now()}`,
          subject: "Physics",
          topic: "Optics",
          question: "When light rays pass from air (n = 1.0) into glass (n = 1.52), what change occurs to the light's wavelength and frequency?",
          options: [
            "Wavelength decreases, frequency remains constant",
            "Frequency increases, wavelength remains constant",
            "Both wavelength and frequency double",
            "Both wavelength and frequency decrease"
          ],
          answerIndex: 0,
          hint: "Frequency depends only on the source, while wave velocity v = f * λ decreases in optically denser media.",
          explanation: "Frequency is invariant when crossing medium boundaries. Because v = c / n slows down, wavelength λ = v / f must decrease proportionately.",
          source: { title: "HyperPhysics - Refraction of Light", url: "http://hyperphysics.phy-astr.gsu.edu/hbase/geoopt/refr.html" }
        },
        {
          id: `q-phys-3-${Date.now()}`,
          subject: "Physics",
          topic: "Mechanics",
          question: "An object is thrown vertically upwards with initial velocity v. At the highest point of its trajectory, what are its velocity and acceleration?",
          options: [
            "Velocity = 0, Acceleration = g downwards",
            "Velocity = 0, Acceleration = 0",
            "Velocity = v, Acceleration = g upwards",
            "Velocity = 0, Acceleration = g / 2"
          ],
          answerIndex: 0,
          hint: "Gravity (g = 9.8 m/s²) pulls downwards continuously, regardless of the object's momentary velocity.",
          explanation: "At the peak height, vertical velocity momentarily reaches 0, but gravitational acceleration g remains constant pointing downwards.",
          source: { title: "Khan Academy Physics - Kinematics", url: "https://www.khanacademy.org/science/physics/one-dimensional-motion" }
        },
        {
          id: `q-phys-4-${Date.now()}`,
          subject: "Physics",
          topic: "Electrostatics",
          question: "If the separation distance between two point charges is reduced to 1/3 of its initial value, how does the electrostatic force change?",
          options: ["3 times weaker", "3 times stronger", "9 times stronger", "27 times stronger"],
          answerIndex: 2,
          hint: "Coulomb's law states force F is inversely proportional to the square of distance r (F ∝ 1 / r²).",
          explanation: "Because F ∝ 1 / r², replacing r with (1/3)r yields F' = 1 / (1/3)² = 9 times the initial force.",
          source: { title: "NIST Reference on Coulomb's Law", url: "https://physics.nist.gov" }
        },
        {
          id: `q-phys-5-${Date.now()}`,
          subject: "Physics",
          topic: "Work & Energy",
          question: "If a vehicle's speed is doubled from 30 km/h to 60 km/h, by what factor does its braking distance increase assuming constant braking force?",
          options: ["2 times", "3 times", "4 times", "8 times"],
          answerIndex: 2,
          hint: "Work done by brakes (F * d) equals initial Kinetic Energy (1/2 * m * v²).",
          explanation: "Kinetic energy quadruples when velocity doubles (2² = 4). Therefore, four times as much braking distance is required to dissipate the energy.",
          source: { title: "MIT OCW Physics - Work Energy Theorem", url: "https://ocw.mit.edu" }
        }
      ],
      Chemistry: [
        {
          id: `q-chem-1-${Date.now()}`,
          subject: "Chemistry",
          topic: "Chemical Bonding",
          question: "What type of hybridization is present in the carbon atom of a Methane (CH4) molecule?",
          options: ["sp", "sp²", "sp³", "sp³d"],
          answerIndex: 2,
          hint: "Count the number of single sigma bonds around the central carbon atom (4 single bonds).",
          explanation: "Methane has 4 single sigma bonds forming a tetrahedral geometry with 109.5° angles, corresponding to sp³ hybridization.",
          source: { title: "IUPAC Gold Book - Hybridization", url: "https://goldbook.iupac.org/" }
        },
        {
          id: `q-chem-2-${Date.now()}`,
          subject: "Chemistry",
          topic: "Organic Chemistry",
          question: "Which functional group is characterized by a carbon atom double-bonded to oxygen and single-bonded to a hydroxyl group (-COOH)?",
          options: ["Aldehyde", "Ester", "Carboxylic Acid", "Ketone"],
          answerIndex: 2,
          hint: "Found in acetic acid (vinegar) and amino acid side groups.",
          explanation: "-COOH is the carboxyl group, defining carboxylic acids which act as weak organic acids.",
          source: { title: "RSC Organic Chemistry Glossary", url: "https://www.rsc.org" }
        },
        {
          id: `q-chem-3-${Date.now()}`,
          subject: "Chemistry",
          topic: "Electrochemistry",
          question: "During electrolysis or inside a galvanic cell, at which electrode does oxidation always take place?",
          options: ["Anode", "Cathode", "Salt Bridge", "Aqueous Electrolyte"],
          answerIndex: 0,
          hint: "Remember the mnemonic 'An Ox' (Anode = Oxidation) and 'Red Cat' (Reduction = Cathode).",
          explanation: "Oxidation (loss of electrons) occurs at the Anode in both electrochemical and electrolytic cells.",
          source: { title: "LibreTexts Electrochemistry", url: "https://chem.libretexts.org" }
        },
        {
          id: `q-chem-4-${Date.now()}`,
          subject: "Chemistry",
          topic: "Thermodynamics",
          question: "For a chemical reaction occurring at constant temperature and pressure, under what condition is the reaction strictly spontaneous?",
          options: ["ΔG > 0", "ΔG < 0", "ΔH > 0 always", "ΔS < 0 always"],
          answerIndex: 1,
          hint: "Gibbs Free Energy change ΔG = ΔH - TΔS.",
          explanation: "A negative change in Gibbs free energy (ΔG < 0) indicates an exergonic, thermodynamically spontaneous process.",
          source: { title: "PubChem Thermodynamics", url: "https://pubchem.ncbi.nlm.nih.gov" }
        }
      ],
      Mathematics: [
        {
          id: `q-math-1-${Date.now()}`,
          subject: "Mathematics",
          topic: "Calculus Limits",
          question: "What is the limit as x approaches 0 of sin(5x) / x?",
          options: ["0", "1", "5", "Undefined"],
          answerIndex: 2,
          hint: "Use lim (u->0) sin(u)/u = 1 or apply L'Hôpital's Rule.",
          explanation: "lim (x->0) [sin(5x)/x] = 5 * lim (5x->0) [sin(5x)/(5x)] = 5 * 1 = 5.",
          source: { title: "MIT OCW Single Variable Calculus", url: "https://ocw.mit.edu/courses/mathematics/" }
        },
        {
          id: `q-math-2-${Date.now()}`,
          subject: "Mathematics",
          topic: "Derivatives",
          question: "What is the derivative with respect to x of f(x) = x³ * e^(2x)?",
          options: [
            "3x² * e^(2x)",
            "e^(2x) * (3x² + 2x³)",
            "6x² * e^(2x)",
            "x³ * 2e^(2x)"
          ],
          answerIndex: 1,
          hint: "Apply the Product Rule: d/dx [u * v] = u'v + uv'.",
          explanation: "u = x³ (u' = 3x²), v = e^(2x) (v' = 2e^(2x)). f'(x) = 3x² * e^(2x) + x³ * 2e^(2x) = e^(2x)(3x² + 2x³).",
          source: { title: "Wolfram MathWorld - Derivative Rules", url: "https://mathworld.wolfram.com" }
        },
        {
          id: `q-math-3-${Date.now()}`,
          subject: "Mathematics",
          topic: "Integration",
          question: "What is the indefinite integral ∫ (1 / (1 + x²)) dx?",
          options: ["ln|1 + x²| + C", "arctan(x) + C", "arcsin(x) + C", "-1 / (1+x) + C"],
          answerIndex: 1,
          hint: "Standard inverse trigonometric derivative: d/dx arctan(x) = 1 / (1 + x²).",
          explanation: "∫ 1/(1+x²) dx = arctan(x) + C.",
          source: { title: "Khan Academy Calculus - Integration", url: "https://www.khanacademy.org" }
        },
        {
          id: `q-math-4-${Date.now()}`,
          subject: "Mathematics",
          topic: "Probability",
          question: "Two fair 6-sided dice are rolled simultaneously. What is the probability that the sum of the top faces equals 7?",
          options: ["1/36", "1/12", "1/6", "5/36"],
          answerIndex: 2,
          hint: "Count total favorable pairs: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) out of 36 outcomes.",
          explanation: "There are 6 favorable outcomes out of 36 total sample space elements: 6/36 = 1/6.",
          source: { title: "StatQuest Probability Essentials", url: "https://statquest.org" }
        }
      ],
      Biology: [
        {
          id: `q-bio-1-${Date.now()}`,
          subject: "Biology",
          topic: "Cellular Biology",
          question: "Which organelle is responsible for synthesizing lipids and detoxifying metabolic byproducts in eukaryotic cells?",
          options: ["Rough ER", "Smooth ER", "Golgi Complex", "Lysosome"],
          answerIndex: 1,
          hint: "Lacks attached ribosomes on its outer membrane surface.",
          explanation: "Smooth ER synthesizes phospholipids and steroids and houses enzymes that detoxify drugs and harmful compounds.",
          source: { title: "Nature Education - Endoplasmic Reticulum", url: "https://www.nature.com/scitable" }
        },
        {
          id: `q-bio-2-${Date.now()}`,
          subject: "Biology",
          topic: "Genetics & DNA",
          question: "According to Chargaff's rules of DNA base pairing, if a sample of double-stranded DNA contains 28% Cytosine, what percentage of Adenine is present?",
          options: ["22%", "28%", "44%", "56%"],
          answerIndex: 0,
          hint: "%C = %G and %A = %T. Total = 100%.",
          explanation: "Cytosine (28%) = Guanine (28%), leaving 100 - 56 = 44% for A + T. Therefore Adenine = 44 / 2 = 22%.",
          source: { title: "NIH National Human Genome Research", url: "https://www.genome.gov" }
        },
        {
          id: `q-bio-3-${Date.now()}`,
          subject: "Biology",
          topic: "Ecology",
          question: "According to Lindeman's 10% Law of energy transfer, what fraction of energy is passed to the next trophic level in a food chain?",
          options: ["10%", "50%", "90%", "100%"],
          answerIndex: 0,
          hint: "The remaining 90% is lost as metabolic heat and unconsumed waste.",
          explanation: "Only about 10% of ecological energy stored as biomass transfers up to successive trophic consumer levels.",
          source: { title: "Nature Education - Ecological Pyramids", url: "https://www.nature.com/scitable" }
        }
      ],
      "Computer Science": [
        {
          id: `q-cs-1-${Date.now()}`,
          subject: "Computer Science",
          topic: "Data Structures",
          question: "Which data structure operates strictly on a Last-In, First-Out (LIFO) basis?",
          options: ["Queue", "Stack", "Array", "Linked List"],
          answerIndex: 1,
          hint: "Think of a stack of dinner plates where the top item is popped first.",
          explanation: "A Stack pushes and pops items from the top, enforcing Last-In First-Out ordering.",
          source: { title: "GeeksforGeeks - Stack Data Structure", url: "https://www.geeksforgeeks.org/stack-data-structure/" }
        },
        {
          id: `q-cs-2-${Date.now()}`,
          subject: "Computer Science",
          topic: "Algorithms",
          question: "Which sorting algorithm employs a Divide and Conquer paradigm and guarantees O(n log n) time complexity in all cases?",
          options: ["Quick Sort", "Bubble Sort", "Merge Sort", "Insertion Sort"],
          answerIndex: 2,
          hint: "Recursively splits array in halves and merges sorted sub-arrays.",
          explanation: "Merge Sort repeatedly divides arrays into halves (log n levels) and merges sub-lists in linear O(n) time.",
          source: { title: "MIT OCW Introduction to Algorithms", url: "https://ocw.mit.edu" }
        }
      ],
      Economics: [
        {
          id: `q-econ-1-${Date.now()}`,
          subject: "Economics",
          topic: "Microeconomics",
          question: "What occurs when the market price is set above the equilibrium price in a free market?",
          options: ["Surplus (Excess Supply)", "Shortage (Excess Demand)", "Market Equilibrium", "Monopoly"],
          answerIndex: 0,
          hint: "When price is high, producers supply more than consumers want to buy.",
          explanation: "If price > equilibrium price, quantity supplied exceeds quantity demanded, creating a surplus.",
          source: { title: "Investopedia - Market Equilibrium", url: "https://www.investopedia.com/terms/e/equilibrium.asp" }
        },
        {
          id: `q-econ-2-${Date.now()}`,
          subject: "Economics",
          topic: "Macroeconomics",
          question: "In national accounting, what is the formula for Gross Domestic Product (GDP) using the expenditure approach?",
          options: [
            "GDP = Consumption + Investment + Government Spending + (Exports - Imports)",
            "GDP = Wages + Rents + Interest + Profits",
            "GDP = Total Savings + Taxes - Imports",
            "GDP = Exports - Imports"
          ],
          answerIndex: 0,
          hint: "GDP = C + I + G + (X - M).",
          explanation: "Expenditure approach sums C (household spending), I (business investment), G (govt expenditure), and Net Exports (X - M).",
          source: { title: "Bureau of Economic Analysis GDP Concepts", url: "https://www.bea.gov" }
        }
      ]
    };
