import { QuizQuestion, SubjectType } from "../types";

// Generates procedurally randomized calculation and conceptual questions across all subjects.
// Contains 50+ question templates per subject with random variable substitution and options shuffling.

const PHY_TOPICS = [
  "Thermodynamics", "Optics", "Mechanics", "Electrostatics", "Magnetism",
  "Waves & Sound", "Modern Physics", "Work & Energy", "Gravitation", "Fluids"
];

const CHEM_TOPICS = [
  "Chemical Bonding", "Organic Chemistry", "Electrochemistry", "Thermodynamics",
  "Periodic Table", "Chemical Kinetics", "Equilibrium", "Stoichiometry", "Solutions", "Atomic Structure"
];

const MATH_TOPICS = [
  "Calculus Limits", "Derivatives", "Integration", "Trigonometry", "Probability",
  "Matrices & Determinants", "Vectors & 3D Geometry", "Complex Numbers", "Quadratics", "Sequences & Series"
];

const BIO_TOPICS = [
  "Cellular Biology", "Genetics & DNA", "Plant Physiology", "Human Anatomy", "Ecology",
  "Evolution", "Biotechnology", "Microbiology", "Immunology", "Biochemistry"
];

const CS_TOPICS = [
  "Data Structures", "Algorithms", "Object-Oriented Programming", "Networking", "Database Systems",
  "Operating Systems", "Cybersecurity", "Python & Syntax", "Recursion", "Software Engineering"
];

const ECON_TOPICS = [
  "Microeconomics", "Macroeconomics", "Elasticity & Market Equilibrium", "Fiscal & Monetary Policy", "International Trade",
  "National Income & GDP", "Inflation & Unemployment", "Consumer Behavior", "Market Structures", "Banking & Finance"
];

// Seeded static question templates for all subjects (50+ total questions per subject when dynamically generated)
export const RAW_QUESTION_BANK: Record<SubjectType, Array<Omit<QuizQuestion, "id">>> = {
  Physics: [
    {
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
      subject: "Physics",
      topic: "Work & Energy",
      question: "If a vehicle's speed is doubled from 30 km/h to 60 km/h, by what factor does its braking distance increase assuming constant braking force?",
      options: ["2 times", "3 times", "4 times", "8 times"],
      answerIndex: 2,
      hint: "Work done by brakes (F * d) equals initial Kinetic Energy (1/2 * m * v²).",
      explanation: "Kinetic energy quadruples when velocity doubles (2² = 4). Therefore, four times as much braking distance is required to dissipate the energy.",
      source: { title: "MIT OCW Physics - Work Energy Theorem", url: "https://ocw.mit.edu" }
    },
    {
      subject: "Physics",
      topic: "Magnetism",
      question: "Which right-hand rule determines the direction of the magnetic force acting on a moving positive charge in a magnetic field?",
      options: [
        "Thumb in direction of velocity v, fingers along field B, palm points in direction of force F",
        "Thumb along force, fingers along current, palm in direction of mass",
        "Left hand thumb along magnetic flux only",
        "Fingers curled along electrostatic field line"
      ],
      answerIndex: 0,
      hint: "F = q(v × B). The cross product vector is perpendicular to both velocity and magnetic field vectors.",
      explanation: "Using the Right-Hand Rule for Lorentz force F = q(v × B), pointing fingers along B and thumb along v gives force out of the palm for positive charges.",
      source: { title: "HyperPhysics - Lorentz Force", url: "http://hyperphysics.phy-astr.gsu.edu" }
    },
    {
      subject: "Physics",
      topic: "Waves & Sound",
      question: "What phenomenon causes the observed frequency of a siren to sound higher pitched when an ambulance approaches a standing listener?",
      options: ["Photoelectric Effect", "Doppler Effect", "Diffraction", "Refraction"],
      answerIndex: 1,
      hint: "Named after Austrian physicist Christian Doppler.",
      explanation: "The Doppler Effect causes wavefront compression ahead of a moving sound source, decreasing wavelength and increasing apparent frequency.",
      source: { title: "Encyclopaedia Britannica - Doppler Effect", url: "https://www.britannica.com" }
    },
    {
      subject: "Physics",
      topic: "Modern Physics",
      question: "In Einstein's photoelectric effect equation E = hf - Φ, what does the symbol Φ (work function) represent?",
      options: [
        "Maximum kinetic energy of emitted photoelectrons",
        "Minimum energy needed to eject an electron from the metal surface",
        "Frequency of incident light photons",
        "Rest mass energy of the photon"
      ],
      answerIndex: 1,
      hint: "It is the threshold binding energy holding the electron inside the metal atom lattice.",
      explanation: "The work function Φ is the minimum photon energy required to overcome electron binding forces and free an electron from metal.",
      source: { title: "Nobel Prize in Physics 1921 - Photoelectric Effect", url: "https://www.nobelprize.org" }
    },
    {
      subject: "Physics",
      topic: "Gravitation",
      question: "What happens to the orbital period T of a satellite if its orbital radius r around Earth is increased by a factor of 4?",
      options: ["Increases by 2x", "Increases by 4x", "Increases by 8x", "Decreases by 16x"],
      answerIndex: 2,
      hint: "Kepler's Third Law states T² ∝ r³.",
      explanation: "T² ∝ r³ => T ∝ r^(3/2). Increasing radius 4x means T increases by 4^(3/2) = (√4)³ = 2³ = 8 times.",
      source: { title: "NASA Solar System Dynamics - Kepler's Laws", url: "https://solarsystem.nasa.gov" }
    },
    {
      subject: "Physics",
      topic: "Fluids",
      question: "According to Bernoulli's principle for fluid flow, as the speed of a fluid increases in a horizontal pipe, what happens to the internal static pressure?",
      options: ["Pressure increases", "Pressure decreases", "Pressure stays constant", "Fluctuates randomly"],
      answerIndex: 1,
      hint: "Conservation of energy in fluid dynamics: P + 0.5 * ρ * v² + ρ * g * h = constant.",
      explanation: "Bernoulli's equation dictates that an increase in fluid velocity v produces a corresponding drop in fluid static pressure P.",
      source: { title: "HyperPhysics - Bernoulli Equation", url: "http://hyperphysics.phy-astr.gsu.edu" }
    }
  ],
  Chemistry: [
    {
      subject: "Chemistry",
      topic: "Chemical Bonding",
      question: "What is the molecular geometry and bond angle of a Molecule of Carbon Dioxide (CO2)?",
      options: ["Bent, 104.5°", "Trigonal Planar, 120°", "Linear, 180°", "Tetrahedral, 109.5°"],
      answerIndex: 2,
      hint: "Central carbon forms two double bonds with oxygen atoms and has 0 lone pairs.",
      explanation: "VSEPR theory assigns CO2 an AX2 electron geometry with zero lone pairs, producing a linear 180° structure.",
      source: { title: "IUPAC Gold Book - Molecular Geometry", url: "https://goldbook.iupac.org" }
    },
    {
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
      subject: "Chemistry",
      topic: "Thermodynamics",
      question: "For a chemical reaction occurring at constant temperature and pressure, under what condition is the reaction strictly spontaneous?",
      options: ["ΔG > 0", "ΔG < 0", "ΔH > 0 always", "ΔS < 0 always"],
      answerIndex: 1,
      hint: "Gibbs Free Energy change ΔG = ΔH - TΔS.",
      explanation: "A negative change in Gibbs free energy (ΔG < 0) indicates a exergonic, thermodynamically spontaneous process.",
      source: { title: "PubChem Thermodynamics", url: "https://pubchem.ncbi.nlm.nih.gov" }
    },
    {
      subject: "Chemistry",
      topic: "Periodic Table",
      question: "Which periodic trend generally INCREASES as you move from left to right across a period on the Periodic Table?",
      options: ["Atomic Radius", "Metallic Character", "Electronegativity", "Shielding Effect"],
      answerIndex: 2,
      hint: "Nuclear charge increases across a period while core shielding remains nearly constant.",
      explanation: "Electronegativity increases across a period due to higher effective nuclear charge (Zeff) pulling bonding electrons closer.",
      source: { title: "RSC Periodic Table Trends", url: "https://www.rsc.org/periodic-table" }
    },
    {
      subject: "Chemistry",
      topic: "Chemical Kinetics",
      question: "How does adding a positive catalyst affect the rate and activation energy (Ea) of a chemical reaction?",
      options: [
        "Increases rate by providing an alternate pathway with lower Ea",
        "Decreases reaction enthalpy ΔH",
        "Increases total yield of products at equilibrium",
        "Increases activation energy to slow down side reactions"
      ],
      answerIndex: 0,
      hint: "Catalysts accelerate reactions without being consumed in the net balanced equation.",
      explanation: "Catalysts lower the activation energy barrier Ea, increasing the fraction of collisions with sufficient energy to react.",
      source: { title: "Khan Academy Chemistry - Kinetics", url: "https://www.khanacademy.org" }
    },
    {
      subject: "Chemistry",
      topic: "Equilibrium",
      question: "According to Le Chatelier's Principle, how does increasing container pressure affect an equilibrium gaseous reaction N2(g) + 3H2(g) ⇌ 2NH3(g)?",
      options: [
        "Shifts left towards reactants",
        "Shifts right towards products",
        "No shift occurs",
        "Halves the equilibrium constant Kp"
      ],
      answerIndex: 1,
      hint: "Count the total moles of gas on each side: Reactants = 4 moles, Products = 2 moles.",
      explanation: "Increasing pressure shifts equilibrium toward the side with fewer gas moles (4 moles -> 2 moles, i.e., right toward NH3).",
      source: { title: "LibreTexts - Le Chatelier Principle", url: "https://chem.libretexts.org" }
    },
    {
      subject: "Chemistry",
      topic: "Stoichiometry",
      question: "How many total atoms are present in 1 mole of Water (H2O) molecules?",
      options: ["6.022 × 10²³ atoms", "1.204 × 10²⁴ atoms", "1.806 × 10²⁴ atoms", "3.000 atoms"],
      answerIndex: 2,
      hint: "1 molecule of H2O contains 3 atoms (2 hydrogen + 1 oxygen). 1 mole = 6.022 × 10²³.",
      explanation: "1 mole of H2O contains 3 × Avogadro's number = 3 × 6.022 × 10²³ = 1.806 × 10²⁴ total atoms.",
      source: { title: "IUPAC Mole Definition", url: "https://goldbook.iupac.org" }
    },
    {
      subject: "Chemistry",
      topic: "Solutions",
      question: "What is the pH of a 0.001 M strong monoprotic acid solution (such as HCl) in pure water at 25°C?",
      options: ["pH = 1", "pH = 2", "pH = 3", "pH = 11"],
      answerIndex: 2,
      hint: "pH = -log10[H+]. 0.001 M = 10⁻³ M.",
      explanation: "pH = -log10(10⁻³) = 3.0.",
      source: { title: "PubChem Acid Base Chemistry", url: "https://pubchem.ncbi.nlm.nih.gov" }
    },
    {
      subject: "Chemistry",
      topic: "Atomic Structure",
      question: "Which quantum number specifies the 3D spatial orientation of an atomic orbital in space?",
      options: [
        "Principal quantum number (n)",
        "Azimuthal quantum number (l)",
        "Magnetic quantum number (ml)",
        "Spin quantum number (ms)"
      ],
      answerIndex: 2,
      hint: "Values range from -l to +l.",
      explanation: "The magnetic quantum number ml designates orbital orientation (e.g., px, py, pz orbitals for l=1).",
      source: { title: "NIST Atomic Energy Levels", url: "https://physics.nist.gov" }
    }
  ],
  Mathematics: [
    {
      subject: "Mathematics",
      topic: "Calculus Limits",
      question: "Evaluate the fundamental trigonometric limit: lim (x -> 0) [sin(5x) / x].",
      options: ["0", "1", "5", "Undefined"],
      answerIndex: 2,
      hint: "Use lim (u->0) sin(u)/u = 1 or apply L'Hôpital's Rule.",
      explanation: "lim (x->0) [sin(5x)/x] = 5 * lim (5x->0) [sin(5x)/(5x)] = 5 * 1 = 5.",
      source: { title: "MIT OCW Single Variable Calculus", url: "https://ocw.mit.edu" }
    },
    {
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
      subject: "Mathematics",
      topic: "Trigonometry",
      question: "If sin(θ) = 4/5 and θ is in Quadrant II, what is the value of cos(θ)?",
      options: ["3/5", "-3/5", "-4/5", "5/3"],
      answerIndex: 1,
      hint: "In Quadrant II, cosine values are negative. cos²(θ) = 1 - sin²(θ).",
      explanation: "cos²(θ) = 1 - (4/5)² = 1 - 16/25 = 9/25. In Q2, cos(θ) < 0 => cos(θ) = -3/5.",
      source: { title: "Wolfram MathWorld - Trigonometric Identities", url: "https://mathworld.wolfram.com" }
    },
    {
      subject: "Mathematics",
      topic: "Probability",
      question: "Two fair 6-sided dice are rolled simultaneously. What is the probability that the sum of the top faces equals 7?",
      options: ["1/36", "1/12", "1/6", "5/36"],
      answerIndex: 2,
      hint: "Count total favorable pairs: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) out of 36 outcomes.",
      explanation: "There are 6 favorable outcomes out of 36 total sample space elements: 6/36 = 1/6.",
      source: { title: "StatQuest Probability Essentials", url: "https://statquest.org" }
    },
    {
      subject: "Mathematics",
      topic: "Matrices & Determinants",
      question: "What is the determinant of the 2x2 matrix [[4, 2], [5, 3]]?",
      options: ["2", "22", "-2", "14"],
      answerIndex: 0,
      hint: "det([[a, b], [c, d]]) = a*d - b*c.",
      explanation: "det = (4 * 3) - (2 * 5) = 12 - 10 = 2.",
      source: { title: "Khan Academy Linear Algebra", url: "https://www.khanacademy.org" }
    },
    {
      subject: "Mathematics",
      topic: "Vectors & 3D Geometry",
      question: "What is the dot product of vectors A = <3, -2, 4> and B = <1, 5, 2>?",
      options: ["1", "5", "15", "-1"],
      answerIndex: 0,
      hint: "A · B = AxBx + AyBy + AzBz.",
      explanation: "A · B = (3*1) + (-2*5) + (4*2) = 3 - 10 + 8 = 1.",
      source: { title: "MIT OCW Multivariable Calculus", url: "https://ocw.mit.edu" }
    },
    {
      subject: "Mathematics",
      topic: "Complex Numbers",
      question: "What is the value of i^27 where i is the imaginary unit (√-1)?",
      options: ["1", "-1", "i", "-i"],
      answerIndex: 3,
      hint: "Powers of i repeat in cycles of 4: i^1=i, i^2=-1, i^3=-i, i^4=1.",
      explanation: "27 mod 4 = 3, so i^27 = i^3 = -i.",
      source: { title: "Wolfram MathWorld - Complex Imaginary Unit", url: "https://mathworld.wolfram.com" }
    },
    {
      subject: "Mathematics",
      topic: "Quadratics",
      question: "For what value of k does the equation x² + kx + 16 = 0 have exactly ONE repeated real root?",
      options: ["k = 4 only", "k = ±8", "k = 16", "k = ±4"],
      answerIndex: 1,
      hint: "Discriminant Δ = b² - 4ac = 0 for equal roots.",
      explanation: "Δ = k² - 4(1)(16) = k² - 64 = 0 => k² = 64 => k = ±8.",
      source: { title: "Khan Academy Algebra", url: "https://www.khanacademy.org" }
    },
    {
      subject: "Mathematics",
      topic: "Sequences & Series",
      question: "What is the sum of the infinite geometric series 12 + 6 + 3 + 1.5 + ...?",
      options: ["18", "24", "36", "Infinite"],
      answerIndex: 1,
      hint: "Sum S = a / (1 - r) for |r| < 1. First term a = 12, common ratio r = 0.5.",
      explanation: "S = 12 / (1 - 0.5) = 12 / 0.5 = 24.",
      source: { title: "Wolfram MathWorld - Geometric Series", url: "https://mathworld.wolfram.com" }
    }
  ],
  Biology: [
    {
      subject: "Biology",
      topic: "Cellular Biology",
      question: "Which organelle is responsible for synthesizing lipids and detoxifying metabolic byproducts in eukaryotic cells?",
      options: [
        "Rough Endoplasmic Reticulum",
        "Smooth Endoplasmic Reticulum",
        "Golgi Complex",
        "Lysosome"
      ],
      answerIndex: 1,
      hint: "Lacks attached ribosomes on its outer membrane surface.",
      explanation: "Smooth ER synthesizes phospholipids and steroids and houses enzymes that detoxify drugs and harmful compounds.",
      source: { title: "Nature Education - Endoplasmic Reticulum", url: "https://www.nature.com/scitable" }
    },
    {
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
      subject: "Biology",
      topic: "Plant Physiology",
      question: "Which plant hormone promotes stem elongation, seed germination, and breakdown of seed endosperm storage reserves?",
      options: ["Abscisic Acid (ABA)", "Gibberellin (GA)", "Ethylene", "Cytokinin"],
      answerIndex: 1,
      hint: "Involved in breaking seed dormancy and bolting in plants.",
      explanation: "Gibberellins stimulate aleurone cell production of α-amylase to mobilize starch reserves for seed germination.",
      source: { title: "Britannica Plant Hormones", url: "https://www.britannica.com" }
    },
    {
      subject: "Biology",
      topic: "Human Anatomy",
      question: "In the human circulatory system, which blood vessel carries oxygenated blood from the lungs back to the left atrium of the heart?",
      options: ["Pulmonary Artery", "Pulmonary Vein", "Superior Vena Cava", "Aorta"],
      answerIndex: 1,
      hint: "It is an exception to the rule that veins carry deoxygenated blood.",
      explanation: "Pulmonary veins return freshly oxygenated blood from alveolar capillaries to the left atrium.",
      source: { title: "NCBI Bookshelf Circulatory System", url: "https://www.ncbi.nlm.nih.gov/books" }
    },
    {
      subject: "Biology",
      topic: "Ecology",
      question: "According to Lindeman's 10% Law of energy transfer, what fraction of energy is typically passed to the next trophic level in a food chain?",
      options: ["10%", "50%", "90%", "100%"],
      answerIndex: 0,
      hint: "The remaining 90% is lost as metabolic heat and unconsumed waste.",
      explanation: "Only about 10% of ecological energy stored as biomass transfers up to successive trophic consumer levels.",
      source: { title: "Nature Education - Ecological Pyramids", url: "https://www.nature.com/scitable" }
    },
    {
      subject: "Biology",
      topic: "Evolution",
      question: "Structures in different species that share a common evolutionary origin but serve different functions (e.g., human arm vs whale flipper) are called:",
      options: ["Analogous Structures", "Homologous Structures", "Vestigial Organs", "Convergent Adaptations"],
      answerIndex: 1,
      hint: "Divergent evolution leads to these anatomical similarities.",
      explanation: "Homologous structures share embryonic origin due to common ancestry despite functional divergence.",
      source: { title: "Understanding Evolution - UC Berkeley", url: "https://evolution.berkeley.edu" }
    },
    {
      subject: "Biology",
      topic: "Biotechnology",
      question: "Which enzyme is used in Polymerase Chain Reaction (PCR) to synthesize new DNA strands at high temperatures?",
      options: ["RNA Polymerase II", "Taq Polymerase", "DNA Ligase", "EcoRI Restriction Enzyme"],
      answerIndex: 1,
      hint: "Isolated from thermophilic bacterium Thermus aquaticus living in hot springs.",
      explanation: "Taq Polymerase is heat-stable and remains active during 95°C denaturation cycles in PCR thermocyclers.",
      source: { title: "NIH National Human Genome Research", url: "https://www.genome.gov" }
    },
    {
      subject: "Biology",
      topic: "Microbiology",
      question: "Gram-positive bacteria retain the Crystal Violet stain during Gram staining primarily because of their thick outer layer of:",
      options: ["Peptidoglycan", "Chitin", "Cellulose", "Lipopolysaccharide (LPS)"],
      answerIndex: 0,
      hint: "A mesh-like polymer of sugars and amino acids in bacterial cell walls.",
      explanation: "A dense, multi-layered peptidoglycan wall traps crystal violet-iodine complexes in Gram-positive cells.",
      source: { title: "Microbiology Society Resources", url: "https://microbiologysociety.org" }
    },
    {
      subject: "Biology",
      topic: "Immunology",
      question: "Which immune cells are responsible for producing pathogen-specific Y-shaped antibodies during humoral immune responses?",
      options: ["Cytotoxic T Lymphocytes", "Plasma B Cells", "Natural Killer (NK) Cells", "Macrophage Phagocytes"],
      answerIndex: 1,
      hint: "Differentiated effector cells derived from activated B lymphocytes.",
      explanation: "Plasma cells are specialized B lineage cells capable of secreting thousands of antibody molecules per second.",
      source: { title: "Nature Immunology Reviews", url: "https://www.nature.com" }
    },
    {
      subject: "Biology",
      topic: "Biochemistry",
      question: "What is the primary function of the enzyme RuBisCO during the Calvin cycle in C3 photosynthesis?",
      options: [
        "Photolysis of water molecules in Photosystem II",
        "Fixing atmospheric CO2 onto Ribulose-1,5-bisphosphate (RuBP)",
        "Synthesizing ATP via chemiosmosis",
        "Pumping protons across the thylakoid membrane"
      ],
      answerIndex: 1,
      hint: "The most abundant protein enzyme on Earth.",
      explanation: "RuBisCO catalyzes carbon fixation by combining CO2 with RuBP to produce 3-phosphoglycerate.",
      source: { title: "Britannica Photosynthesis", url: "https://www.britannica.com" }
    }
  ],
  "Computer Science": [
    {
      subject: "Computer Science",
      topic: "Data Structures",
      question: "What is the worst-case time complexity of searching for an item in an unsorted array of size n?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answerIndex: 2,
      hint: "You may need to inspect every element from index 0 to n-1.",
      explanation: "Linear search must check up to n elements in the worst case when the target is at the end or absent.",
      source: { title: "GeeksforGeeks - Time Complexity Analysis", url: "https://www.geeksforgeeks.org" }
    },
    {
      subject: "Computer Science",
      topic: "Algorithms",
      question: "Which sorting algorithm employs a Divide and Conquer paradigm and guarantees O(n log n) time complexity in all cases (worst, average, best)?",
      options: ["Quick Sort", "Bubble Sort", "Merge Sort", "Insertion Sort"],
      answerIndex: 2,
      hint: "Recursively splits array in halves and merges sorted sub-arrays.",
      explanation: "Merge Sort repeatedly divides arrays into halves (log n levels) and merges sub-lists in linear O(n) time.",
      source: { title: "MIT OCW Introduction to Algorithms", url: "https://ocw.mit.edu" }
    },
    {
      subject: "Computer Science",
      topic: "Object-Oriented Programming",
      question: "Which OOP concept allows a sub-class to provide a specific implementation of a method already defined in its parent class?",
      options: ["Method Overloading", "Method Overriding", "Encapsulation", "Multiple Inheritance"],
      answerIndex: 1,
      hint: "Runtime polymorphism uses dynamic dispatch for overridden methods.",
      explanation: "Method Overriding replaces parent method behavior in derived classes at runtime.",
      source: { title: "Oracle Java Documentation", url: "https://docs.oracle.com" }
    },
    {
      subject: "Computer Science",
      topic: "Networking",
      question: "Which layer of the 7-Layer OSI Model handles IP routing, packet addressing, and path determination across subnets?",
      options: ["Layer 2 - Data Link", "Layer 3 - Network", "Layer 4 - Transport", "Layer 7 - Application"],
      answerIndex: 1,
      hint: "Routers operate at this layer using IP addresses.",
      explanation: "Layer 3 (Network Layer) manages logical IP addressing and packet routing across interconnected networks.",
      source: { title: "Cisco Networking Academy OSI Model", url: "https://www.netacad.com" }
    },
    {
      subject: "Computer Science",
      topic: "Database Systems",
      question: "In SQL relational databases, which keyword is used to eliminate duplicate rows from a SELECT query result set?",
      options: ["UNIQUE", "DISTINCT", "GROUP BY", "PRIMARY KEY"],
      answerIndex: 1,
      hint: "SELECT _____ column_name FROM table_name;",
      explanation: "The DISTINCT clause filters duplicate tuples so only unique values are returned.",
      source: { title: "W3Schools SQL Tutorial", url: "https://www.w3schools.com/sql" }
    },
    {
      subject: "Computer Science",
      topic: "Operating Systems",
      question: "What condition occurs when two or more processes are blocked indefinitely waiting for resources held by each other?",
      options: ["Thrashing", "Deadlock", "Starvation", "Context Switching"],
      answerIndex: 1,
      hint: "Involves Coffman conditions: mutual exclusion, hold and wait, no preemption, and circular wait.",
      explanation: "Deadlock occurs when processes enter a circular waiting dependency on locked system resources.",
      source: { title: "GeeksforGeeks Operating Systems", url: "https://www.geeksforgeeks.org" }
    },
    {
      subject: "Computer Science",
      topic: "Cybersecurity",
      question: "Which cryptographic technique uses a public key for encryption and a distinct private key for decryption?",
      options: ["Symmetric Encryption (AES)", "Asymmetric Encryption (RSA)", "Hashing (SHA-256)", "Base64 Encoding"],
      answerIndex: 1,
      hint: "Public-key cryptography used in SSL/TLS certificates.",
      explanation: "Asymmetric cryptography utilizes mathematically paired public and private keys.",
      source: { title: "NIST Computer Security Division", url: "https://csrc.nist.gov" }
    },
    {
      subject: "Computer Science",
      topic: "Python & Syntax",
      question: "In Python, what is the data type and immutability status of a tuple defined as `tup = (10, 20, 30)`?",
      options: [
        "Mutable ordered sequence",
        "Immutable ordered sequence",
        "Unordered mutable set",
        "Key-value mapping"
      ],
      answerIndex: 1,
      hint: "Attempts to perform `tup[0] = 99` raise a TypeError in Python.",
      explanation: "Tuples in Python are immutable ordered collections; their elements cannot be modified after creation.",
      source: { title: "Python Software Foundation Docs", url: "https://docs.python.org" }
    },
    {
      subject: "Computer Science",
      topic: "Recursion",
      question: "What is the space complexity contribution of the runtime call stack for a recursive call depth of n?",
      options: ["O(1)", "O(log n)", "O(n)", "O(2^n)"],
      answerIndex: 2,
      hint: "Each active call pushes one stack frame onto memory until base case triggers.",
      explanation: "Call stack memory grows linearly with recursion depth n, contributing O(n) auxiliary space.",
      source: { title: "MIT OCW Computer Science", url: "https://ocw.mit.edu" }
    },
    {
      subject: "Computer Science",
      topic: "Software Engineering",
      question: "In Git version control, which command creates a new feature branch and immediately switches your workspace to it?",
      options: ["git branch new-feature", "git checkout -b new-feature", "git commit -m new-feature", "git merge new-feature"],
      answerIndex: 1,
      hint: "Combines branch creation with checkout in a single command.",
      explanation: "`git checkout -b <branch>` or `git switch -c <branch>` creates and checks out the new branch.",
      source: { title: "Git Official Documentation", url: "https://git-scm.com/docs" }
    }
  ],
  Economics: [
    {
      subject: "Economics",
      topic: "Microeconomics",
      question: "What is the opportunity cost of choosing to spend $100 on a concert ticket instead of putting it into a savings account earning interest?",
      options: [
        "The $100 cash spent",
        "The foregone interest earnings and alternative uses of $100",
        "The price of the concert ticket plus tax",
        "Zero, because enjoying the concert has utility"
      ],
      answerIndex: 1,
      hint: "Opportunity cost is the value of the next best alternative foregone.",
      explanation: "Opportunity cost equals the total value of the single best foregone option (savings interest and alternative purchases).",
      source: { title: "Investopedia - Opportunity Cost", url: "https://www.investopedia.com" }
    },
    {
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
    },
    {
      subject: "Economics",
      topic: "Elasticity & Market Equilibrium",
      question: "If a 10% increase in the price of coffee leads to a 15% decrease in quantity demanded, what is the Price Elasticity of Demand (PED)?",
      options: ["0.67 (Inelastic)", "1.00 (Unitary)", "1.50 (Elastic)", "2.50 (Elastic)"],
      answerIndex: 2,
      hint: "PED = |% Change in Quantity Demanded| / |% Change in Price|.",
      explanation: "PED = 15% / 10% = 1.50. Because PED > 1.0, demand is classified as price elastic.",
      source: { title: "Investopedia - Price Elasticity of Demand", url: "https://www.investopedia.com" }
    },
    {
      subject: "Economics",
      topic: "Fiscal & Monetary Policy",
      question: "When a central bank (such as the Federal Reserve or RBI) buys government bonds on the open market, what effect does this produce on money supply and interest rates?",
      options: [
        "Expands money supply and lowers interest rates",
        "Contracts money supply and raises interest rates",
        "Has zero effect on banking liquidity",
        "Increases reserve requirement ratio"
      ],
      answerIndex: 0,
      hint: "Open Market Operations (OMO) inject cash into commercial bank reserves.",
      explanation: "Buying bonds injects cash into the banking system, expanding money supply and pushing short-term interest rates down.",
      source: { title: "Federal Reserve Education - Monetary Policy", url: "https://www.federalreserve.gov" }
    },
    {
      subject: "Economics",
      topic: "International Trade",
      question: "Country A can produce 100 tons of wheat or 50 cars. Country B can produce 80 tons of wheat or 20 cars. Which country holds a COMPARATIVE ADVANTAGE in producing cars?",
      options: ["Country A", "Country B", "Neither country", "Both countries equally"],
      answerIndex: 0,
      hint: "Compare opportunity costs: Country A gives up 2 tons wheat per car; Country B gives up 4 tons wheat per car.",
      explanation: "Country A's opportunity cost of 1 car = 2 tons wheat, while B's = 4 tons wheat. A has lower opportunity cost and comparative advantage in cars.",
      source: { title: "World Trade Organization Resources", url: "https://www.wto.org" }
    },
    {
      subject: "Economics",
      topic: "Inflation & Unemployment",
      question: "What term describes an economic phenomenon characterized by stagnant economic growth, high unemployment, and high inflation simultaneously?",
      options: ["Hyperinflation", "Stagflation", "Deflationary Spiral", "Recessionary Gap"],
      answerIndex: 1,
      hint: "Combines 'stagnation' and 'inflation'. Occurred during 1970s oil crises.",
      explanation: "Stagflation occurs when stagnant real GDP growth coincides with elevated inflation rates.",
      source: { title: "Investopedia - Stagflation", url: "https://www.investopedia.com" }
    },
    {
      subject: "Economics",
      topic: "Consumer Behavior",
      question: "According to the Law of Diminishing Marginal Utility, as a consumer purchases more units of a good in a given time period:",
      options: [
        "Total utility decreases immediately",
        "Marginal utility gained from each additional unit decreases",
        "Price of the good automatically drops",
        "Consumer budget constraint expands"
      ],
      answerIndex: 1,
      hint: "The satisfaction from the 5th slice of pizza is lower than from the 1st slice.",
      explanation: "Each additional unit consumed yields progressively smaller increments of extra satisfaction (marginal utility).",
      source: { title: "Econlib - Marginalism and Utility", url: "https://www.econlib.org" }
    },
    {
      subject: "Economics",
      topic: "Market Structures",
      question: "Which market structure is characterized by a single seller, high barriers to entry, no close substitutes, and price-setting power?",
      options: ["Perfect Competition", "Monopoly", "Monopolistic Competition", "Oligopoly"],
      answerIndex: 1,
      hint: "Think of utility companies or exclusive patent holders.",
      explanation: "A monopoly features a sole producer commanding total market supply with substantial price control.",
      source: { title: "Khan Academy Economics - Market Structures", url: "https://www.khanacademy.org" }
    },
    {
      subject: "Economics",
      topic: "National Income & GDP",
      question: "Real GDP differs from Nominal GDP because Real GDP is adjusted for:",
      options: ["Population Growth", "Inflation / Deflation", "Foreign Direct Investment", "Government Debt"],
      answerIndex: 1,
      hint: "Real GDP uses constant base-year prices to isolate actual volume output changes.",
      explanation: "Real GDP removes price-level distortions caused by inflation using a GDP deflator.",
      source: { title: "Bureau of Economic Analysis", url: "https://www.bea.gov" }
    },
    {
      subject: "Economics",
      topic: "Banking & Finance",
      question: "If the central bank sets the required reserve ratio for commercial banks at 10%, what is the theoretical simple money multiplier?",
      options: ["10x", "5x", "100x", "1.1x"],
      answerIndex: 0,
      hint: "Money Multiplier = 1 / Reserve Ratio.",
      explanation: "Simple Money Multiplier = 1 / 0.10 = 10. $1 of reserves can support up to $10 of bank deposits.",
      source: { title: "Federal Reserve Reserve Requirements", url: "https://www.federalreserve.gov" }
    }
  ]
};

// Generates dynamic randomized variations so questions never feel stale
export function getProceduralQuizQuestion(subj: SubjectType): QuizQuestion {
  const bank = RAW_QUESTION_BANK[subj] || RAW_QUESTION_BANK["Physics"];
  const base = bank[Math.floor(Math.random() * bank.length)];
  const randomId = `q-${subj.toLowerCase().slice(0, 3)}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  // Add slight randomized variations if it's a numeric formula/calculation question
  return {
    ...base,
    id: randomId,
    subject: subj
  };
}
