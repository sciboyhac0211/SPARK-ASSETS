// Curated reels library - pure data, no imports.
//
// It is used in TWO places, which is why it has no dependencies:
//   - the /api/reels/generate function (fallback when the AI is unavailable)
//   - the browser bundle (src/components/ReelPlayer.tsx) so the feed shows
//     instantly and can never be empty, even if the server is unreachable.
//
// Every youtubeId below was checked against YouTube's public oEmbed endpoint
// (exists + embedding allowed) and matches the reel's topic. Channel noted
// next to each one so they're easy to re-check or replace later.

export interface LibraryReel {
  id: string;
  youtubeId: string;
  title: string;
  subject: string;
  topic: string;
  board: string;
  duration: string;
  concept: string;
  source: { title: string; url: string };
  microQuiz: { question: string; options: string[]; answerIndex: number; explanation: string };
}

export const REELS_LIBRARY: Record<string, LibraryReel[]> = {
  Physics: [
    {
      id: "phy-1",
      youtubeId: "EwGGh1dC3kQ", // Khan Academy - Newton's second law
      title: "Newton's Second Law & Net Force Dynamics",
      subject: "Physics",
      topic: "Laws of Motion",
      board: "CBSE / AP Physics / IB",
      duration: "8:00",
      concept: "F_net = m * a. Acceleration is directly proportional to net force and inversely proportional to mass. If mass doubles while force stays constant, acceleration is halved.",
      source: { title: "Khan Academy Physics - Newton's Laws", url: "https://www.khanacademy.org/science/physics/forces-newtons-laws" },
      microQuiz: {
        question: "If a net force of 20 N is applied to a 4 kg object, what is its acceleration?",
        options: ["2 m/s²", "5 m/s²", "10 m/s²", "80 m/s²"],
        answerIndex: 1,
        explanation: "Acceleration a = F / m = 20 N / 4 kg = 5 m/s²."
      }
    },
    {
      id: "phy-2",
      youtubeId: "ZEUQwjBb-fY", // Professor Phi - Snell's Law
      title: "Snell's Law & Refraction of Light",
      subject: "Physics",
      topic: "Optics",
      board: "IB / ICSE / AP Physics",
      duration: "5:00",
      concept: "n1 * sin(θ1) = n2 * sin(θ2). When light enters a denser medium (higher refractive index n), it slows down and bends towards the normal.",
      source: { title: "HyperPhysics - Refraction & Snell's Law", url: "http://hyperphysics.phy-astr.gsu.edu/hbase/geoopt/refr.html" },
      microQuiz: {
        question: "When light travels from air (n = 1.0) into glass (n = 1.5), what happens to the angle relative to the normal?",
        options: ["It increases", "It decreases (bends toward normal)", "It stays identical", "It turns 180 degrees"],
        answerIndex: 1,
        explanation: "As n increases, sin(θ) must decrease, so the ray bends closer to the normal line."
      }
    },
    {
      id: "phy-3",
      youtubeId: "nnMirzeTepQ", // Khan Academy India - Work-energy theorem
      title: "Work-Energy Theorem & Kinetic Energy",
      subject: "Physics",
      topic: "Work & Energy",
      board: "All High School Boards",
      duration: "10:00",
      concept: "Work done W = ΔKE = 1/2 * m * (v_f² - v_i²). Doubling velocity quadruples kinetic energy because velocity is squared!",
      source: { title: "MIT OpenCourseWare - Physics", url: "https://ocw.mit.edu/search/?d=Physics" },
      microQuiz: {
        question: "If the velocity of an object triples, by what factor does its kinetic energy increase?",
        options: ["3x", "6x", "9x", "27x"],
        answerIndex: 2,
        explanation: "Kinetic energy depends on v². (3)² = 9 times."
      }
    },
    {
      id: "phy-4",
      youtubeId: "MsINeZMeTMQ", // Khan Academy - Coulomb's law
      title: "Coulomb's Law & Electrostatic Force",
      subject: "Physics",
      topic: "Electrostatics",
      board: "CBSE / IB / A-Levels",
      duration: "9:00",
      concept: "F = k * |q1 * q2| / r². Electrostatic force follows an inverse-square law with respect to the distance r between the charges.",
      source: { title: "Physics Classroom - Electrostatics", url: "https://www.physicsclassroom.com/class/estatics" },
      microQuiz: {
        question: "If the distance r between two charged point particles is halved, the electrostatic force becomes:",
        options: ["Half as strong", "Twice as strong", "4 times stronger", "8 times stronger"],
        answerIndex: 2,
        explanation: "F ∝ 1 / r², so 1 / (1/2)² = 4 times stronger."
      }
    }
  ],
  Chemistry: [
    {
      id: "chem-1",
      youtubeId: "qObcdZj8YTM", // Khan Academy - The ideal gas law
      title: "Ideal Gas Law: PV = nRT Demystified",
      subject: "Chemistry",
      topic: "States of Matter",
      board: "CBSE / AP / IB Chemistry",
      duration: "8:00",
      concept: "Pressure, volume, moles and temperature are linked by R (8.314 J/mol·K). At constant temperature and volume, doubling the moles of gas doubles the pressure.",
      source: { title: "LibreTexts Chemistry - The Ideal Gas Law", url: "https://chem.libretexts.org/" },
      microQuiz: {
        question: "In PV = nRT, what happens to pressure if volume is halved while T and n remain constant?",
        options: ["Pressure is halved", "Pressure doubles", "Pressure quadruples", "No change"],
        answerIndex: 1,
        explanation: "P = nRT / V. P is inversely proportional to V, so halving V doubles P."
      }
    },
    {
      id: "chem-2",
      youtubeId: "S34qNeGhm_c", // Leah4sci - Electronegativity + size trends
      title: "Electronegativity & Periodic Trends",
      subject: "Chemistry",
      topic: "Periodic Table",
      board: "ICSE / GCSE / CBSE",
      duration: "6:00",
      concept: "Electronegativity increases across a period (left to right) and decreases down a group. Fluorine is the most electronegative element (3.98 on the Pauling scale).",
      source: { title: "RSC Periodic Table", url: "https://www.rsc.org/periodic-table/" },
      microQuiz: {
        question: "Which element has the highest Pauling electronegativity?",
        options: ["Sodium (Na)", "Chlorine (Cl)", "Fluorine (F)", "Francium (Fr)"],
        answerIndex: 2,
        explanation: "Fluorine (F) sits at the top right of the periodic table and attracts bonding electrons most strongly."
      }
    },
    {
      id: "chem-3",
      youtubeId: "XmgRRmxS3is", // Professor Dave Explains - Le Chatelier's Principle
      title: "Chemical Equilibrium & Le Chatelier's Principle",
      subject: "Chemistry",
      topic: "Equilibrium",
      board: "CBSE / AP / IB Chemistry",
      duration: "6:00",
      concept: "When a system at dynamic equilibrium is disturbed by a change in concentration, temperature or pressure, it shifts to counteract the disturbance.",
      source: { title: "LibreTexts Chemistry - Le Chatelier's Principle", url: "https://chem.libretexts.org/" },
      microQuiz: {
        question: "For an exothermic reaction at equilibrium, increasing the temperature shifts the equilibrium position:",
        options: ["Right, toward products", "Left, toward reactants", "Nowhere - it is unchanged", "It stops the reaction entirely"],
        answerIndex: 1,
        explanation: "In an exothermic reaction heat is a product. Raising T shifts equilibrium left to absorb the extra heat."
      }
    },
    {
      id: "chem-4",
      youtubeId: "ParBc0BRN9U", // Crash Chemistry Academy - Concentration and Molarity
      title: "Molarity & Solution Stoichiometry",
      subject: "Chemistry",
      topic: "Solutions & Stoichiometry",
      board: "All High School Chemistry",
      duration: "7:00",
      concept: "Molarity M = moles of solute / volume of solution in litres. Dilution equation: M1 * V1 = M2 * V2.",
      source: { title: "LibreTexts Chemistry - Solution Concentration", url: "https://chem.libretexts.org/" },
      microQuiz: {
        question: "How many moles of NaCl are present in 500 mL of a 2.0 M NaCl solution?",
        options: ["0.5 moles", "1.0 mole", "2.0 moles", "4.0 moles"],
        answerIndex: 1,
        explanation: "Moles = Molarity * Volume (L) = 2.0 M * 0.5 L = 1.0 mole."
      }
    }
  ],
  Mathematics: [
    {
      id: "math-1",
      youtubeId: "bRZmfc1YFsQ", // Khan Academy - Power rule
      title: "The Power Rule in Calculus Derivatives",
      subject: "Mathematics",
      topic: "Calculus",
      board: "AP Calculus / CBSE / A-Levels",
      duration: "6:00",
      concept: "d/dx(x^n) = n * x^(n-1). For f(x) = 5x³, the derivative is 5 * 3 * x² = 15x².",
      source: { title: "Paul's Online Math Notes - Derivatives", url: "https://tutorial.math.lamar.edu/Classes/CalcI/DiffFormulas.aspx" },
      microQuiz: {
        question: "What is the derivative of f(x) = 4x⁴ - 2x + 7?",
        options: ["16x³ - 2", "16x⁴ - 2", "4x³ - 2x", "16x³ + 7"],
        answerIndex: 0,
        explanation: "d/dx(4x⁴) = 16x³, d/dx(-2x) = -2, d/dx(7) = 0."
      }
    },
    {
      id: "math-2",
      youtubeId: "75dMcyCUo2g", // Professor Dave Explains - Unit circle
      title: "Trigonometric Ratios & the Unit Circle",
      subject: "Mathematics",
      topic: "Trigonometry",
      board: "All Boards",
      duration: "6:00",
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
      youtubeId: "i7idZfS8t8w", // Khan Academy - How to use the quadratic formula
      title: "The Quadratic Formula & Discriminant",
      subject: "Mathematics",
      topic: "Algebra & Polynomials",
      board: "CBSE / ICSE / SAT Math",
      duration: "8:00",
      concept: "x = (-b ± √(b² - 4ac)) / (2a). The discriminant Δ = b² - 4ac decides the roots: Δ > 0 (2 real), Δ = 0 (1 repeated real), Δ < 0 (2 complex).",
      source: { title: "Khan Academy Algebra - Quadratics", url: "https://www.khanacademy.org/math/algebra" },
      microQuiz: {
        question: "For the quadratic x² - 6x + 9 = 0, what is the discriminant Δ?",
        options: ["-18", "0 (one repeated real root)", "36", "18"],
        answerIndex: 1,
        explanation: "Δ = (-6)² - 4(1)(9) = 36 - 36 = 0."
      }
    },
    {
      id: "math-4",
      youtubeId: "HZGCoVF3YvM", // 3Blue1Brown - Bayes theorem
      title: "Probability & Bayes' Theorem Essentials",
      subject: "Mathematics",
      topic: "Probability & Statistics",
      board: "AP Statistics / IB Math / CBSE",
      duration: "15:00",
      concept: "P(A|B) = [P(B|A) * P(A)] / P(B). Bayes' theorem updates a probability when new evidence arrives.",
      source: { title: "Khan Academy - Probability", url: "https://www.khanacademy.org/math/statistics-probability" },
      microQuiz: {
        question: "If two events A and B are independent, P(A and B) equals:",
        options: ["P(A) + P(B)", "P(A) * P(B)", "P(A) / P(B)", "P(A) - P(B)"],
        answerIndex: 1,
        explanation: "For independent events, the joint probability P(A ∩ B) = P(A) * P(B)."
      }
    }
  ],
  Biology: [
    {
      id: "bio-1",
      youtubeId: "zrKdz93WlVk", // Amoeba Sisters - Mitosis vs. Meiosis
      title: "Mitosis vs Meiosis Cell Division",
      subject: "Biology",
      topic: "Cell Biology",
      board: "CBSE / IB / AP Biology",
      duration: "8:00",
      concept: "Mitosis creates 2 identical diploid daughter cells for growth and repair. Meiosis produces 4 genetically unique haploid gametes, with crossing over adding variation.",
      source: { title: "Nature Education - Cell Division", url: "https://www.nature.com/scitable/topic/cell-division-14120140/" },
      microQuiz: {
        question: "How many daughter cells does meiosis produce, and what is their ploidy?",
        options: ["2 diploid cells", "4 haploid cells", "4 diploid cells", "2 haploid cells"],
        answerIndex: 1,
        explanation: "Meiosis has two division rounds and produces 4 non-identical haploid gametes."
      }
    },
    {
      id: "bio-2",
      youtubeId: "Qqe4thU-os8", // Amoeba Sisters - DNA Replication
      title: "DNA Replication & Double Helix Structure",
      subject: "Biology",
      topic: "Molecular Genetics",
      board: "CBSE / IB / AP Biology",
      duration: "9:00",
      concept: "DNA replication is semi-conservative. DNA polymerase builds new strands 5' to 3' using A-T (2 hydrogen bonds) and G-C (3 hydrogen bonds) base pairing.",
      source: { title: "NIH National Human Genome Research Institute", url: "https://www.genome.gov" },
      microQuiz: {
        question: "Which enzyme unwinds the DNA double helix during replication?",
        options: ["DNA Polymerase", "DNA Helicase", "DNA Ligase", "RNA Primase"],
        answerIndex: 1,
        explanation: "Helicase breaks the hydrogen bonds between base pairs to open the replication fork."
      }
    },
    {
      id: "bio-3",
      youtubeId: "dAF5FngVa7A", // Professor Dave Explains - Light reactions & Calvin cycle
      title: "Photosynthesis: Light Reactions & Calvin Cycle",
      subject: "Biology",
      topic: "Plant Physiology",
      board: "ICSE / CBSE / IB Biology",
      duration: "10:00",
      concept: "Light reactions happen in the thylakoid membranes and make ATP and NADPH. The Calvin cycle happens in the stroma, where RuBisCO fixes CO2 into G3P sugars.",
      source: { title: "Britannica - Photosynthesis", url: "https://www.britannica.com/science/photosynthesis" },
      microQuiz: {
        question: "Where do the light-dependent reactions of photosynthesis take place?",
        options: ["Stroma", "Thylakoid membrane", "Outer chloroplast membrane", "Mitochondrial matrix"],
        answerIndex: 1,
        explanation: "Chlorophyll in the thylakoid membranes captures light to drive the light reactions."
      }
    }
  ],
  "Computer Science": [
    {
      id: "cs-1",
      youtubeId: "XMUe3zFhM5c", // Bro Code - Big O notation
      title: "Big O Notation & Algorithm Complexity",
      subject: "Computer Science",
      topic: "Data Structures & Algorithms",
      board: "AP CS / CBSE / A-Levels",
      duration: "6:00",
      concept: "Big O notation describes how running time grows with input size. Binary search runs in O(log n) time, whereas linear search takes O(n).",
      source: { title: "MIT OCW - Introduction to Algorithms", url: "https://ocw.mit.edu/search/?q=algorithms" },
      microQuiz: {
        question: "What is the worst-case time complexity of binary search on a sorted array of length n?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
        answerIndex: 1,
        explanation: "Binary search halves the search space each step, giving O(log n) steps."
      }
    },
    {
      id: "cs-2",
      youtubeId: "mz6tAJMVmfM", // CS50 Shorts - Recursion
      title: "Recursion & the Call Stack",
      subject: "Computer Science",
      topic: "Programming Fundamentals",
      board: "AP CS A / CBSE Class 12 CS",
      duration: "8:00",
      concept: "A recursive function calls itself until it reaches a base case. Each call pushes a new frame onto the call stack.",
      source: { title: "GeeksforGeeks - Recursion", url: "https://www.geeksforgeeks.org/recursion/" },
      microQuiz: {
        question: "What happens if a recursive function has no base case?",
        options: ["It runs in O(1) time", "It executes once and returns null", "It causes a stack overflow", "It compiles with a warning only"],
        answerIndex: 2,
        explanation: "Without a base case the calls never stop until the call stack runs out of memory (stack overflow)."
      }
    },
    {
      id: "cs-3",
      youtubeId: "pTB0EiLXUC8", // Programming with Mosh - OOP simplified
      title: "OOP: Encapsulation & Polymorphism",
      subject: "Computer Science",
      topic: "Object-Oriented Programming",
      board: "CBSE / IB Computer Science",
      duration: "7:00",
      concept: "Encapsulation hides an object's data behind methods (getters/setters). Polymorphism lets subclasses override parent methods so one call can behave differently per object.",
      source: { title: "Oracle Java Tutorials - OOP Concepts", url: "https://docs.oracle.com/javase/tutorial/java/concepts/" },
      microQuiz: {
        question: "Which OOP concept bundles data and methods in one class while hiding implementation details?",
        options: ["Inheritance", "Abstraction", "Encapsulation", "Polymorphism"],
        answerIndex: 2,
        explanation: "Encapsulation keeps an object's state private and only exposes it through methods."
      }
    }
  ],
  Economics: [
    {
      id: "econ-1",
      youtubeId: "FBWJYH8DZ1g", // Khan Academy - Intro to price elasticity of demand
      title: "Law of Demand & Price Elasticity",
      subject: "Economics",
      topic: "Microeconomics",
      board: "CBSE / IB Economics / AP Micro",
      duration: "8:00",
      concept: "The law of demand: as price falls, quantity demanded rises. Price elasticity measures responsiveness: % change in Qd / % change in P.",
      source: { title: "Khan Academy - Elasticity", url: "https://www.khanacademy.org/economics-finance-domain/microeconomics" },
      microQuiz: {
        question: "If a 10% price drop causes a 20% increase in quantity demanded, what is the price elasticity of demand?",
        options: ["0.5 (Inelastic)", "1.0 (Unitary)", "2.0 (Elastic)", "20 (Perfectly elastic)"],
        answerIndex: 2,
        explanation: "PED = %ΔQd / %ΔP = 20% / 10% = 2.0, which is elastic (> 1)."
      }
    },
    {
      id: "econ-2",
      youtubeId: "Wy4TGV-tPd8", // Professor Dave Explains - GDP
      title: "Gross Domestic Product (GDP) & National Income",
      subject: "Economics",
      topic: "Macroeconomics",
      board: "CBSE / IB / AP Macro",
      duration: "6:00",
      concept: "GDP = C + I + G + (X - M). It measures the total value of final goods and services produced within a country in a given period.",
      source: { title: "World Bank Open Data - GDP", url: "https://data.worldbank.org" },
      microQuiz: {
        question: "In GDP = C + I + G + (X - M), what does 'G' represent?",
        options: ["Gross savings", "Government spending", "Global exports", "Gains on investments"],
        answerIndex: 1,
        explanation: "G is government spending on goods and services such as infrastructure, defence and public services."
      }
    }
  ]
};

export const LIBRARY_SUBJECTS = Object.keys(REELS_LIBRARY);

export function normalizeSubject(s: unknown): string {
  const lower = String(s || "").toLowerCase();
  if (lower.includes("chem")) return "Chemistry";
  if (lower.includes("math")) return "Mathematics";
  if (lower.includes("bio")) return "Biology";
  if (lower.includes("comp") || lower === "cs") return "Computer Science";
  if (lower.includes("econ")) return "Economics";
  return "Physics";
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Curated reels for the given subjects, interleaved so subjects alternate. */
export function getLibraryReels(subjects: string[]): LibraryReel[] {
  const keys = Array.from(new Set((subjects.length ? subjects : LIBRARY_SUBJECTS).map(normalizeSubject)));
  const pools = keys.map((k) => shuffle(REELS_LIBRARY[k] || []));
  const out: LibraryReel[] = [];
  const longest = Math.max(0, ...pools.map((p) => p.length));
  for (let i = 0; i < longest; i++) {
    for (const pool of pools) if (pool[i]) out.push(pool[i]);
  }
  return out;
}

/** Best curated video for a topic (keyword match), used when the AI's video ID is bad. */
export function pickLibraryVideoFor(subject: string, topicText: string): LibraryReel {
  const pool = REELS_LIBRARY[normalizeSubject(subject)] || REELS_LIBRARY.Physics;
  const words = topicText.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  let best = pool[Math.floor(Math.random() * pool.length)];
  let bestScore = 0;
  for (const reel of pool) {
    const hay = `${reel.title} ${reel.topic} ${reel.concept}`.toLowerCase();
    const score = words.reduce((n, w) => (hay.includes(w) ? n + 1 : n), 0);
    if (score > bestScore) {
      best = reel;
      bestScore = score;
    }
  }
  return best;
}
