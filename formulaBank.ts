import { FormulaChallenge, SubjectType } from "../types";

// The first option passed in is always the correct answer. This removes
// accidental duplicates (e.g. two "40 W" options when I = 2 A), pads back up
// to 4 distinct options if needed, and shuffles them fairly.
function finalizeOptions(opts: string[]): string[] {
  const unique = Array.from(new Set(opts));
  const correct = unique[0];
  for (const factor of [3, 0.25, 1.25, 0.8, 4, 1.5, 6]) {
    if (unique.length >= 4) break;
    const candidate = correct.replace(/-?\d+(\.\d+)?/, (n) => String(parseFloat((parseFloat(n) * factor).toFixed(2))));
    if (!unique.includes(candidate)) unique.push(candidate);
  }
  const out = unique.slice(0, 4);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function generateDynamicFormulaChallenge(subject: SubjectType): FormulaChallenge {
  const ts = Date.now() + Math.floor(Math.random() * 1000);

  if (subject === "Physics") {
    const types = ["newton", "ohm", "ke"];
    const picked = types[Math.floor(Math.random() * types.length)];

    if (picked === "newton") {
      const m = Math.floor(Math.random() * 40) + 5; // 5..45 kg
      const a = Math.floor(Math.random() * 12) + 2;  // 2..13 m/s²
      const f = m * a;
      const opts = finalizeOptions([
        `${f} N`,
        `${f + m} N`,
        `${Math.round(f * 1.5)} N`,
        `${Math.abs(f - a)} N`
      ]);

      const correctIdx = opts.indexOf(`${f} N`);

      return {
        id: `f-dyn-phys-${ts}`,
        formulaName: "Newton's Second Law of Motion",
        formulaLatex: "F = m \\cdot a",
        problemStatement: `An object of mass m = ${m} kg undergoes an acceleration of a = ${a} m/s² along a frictionless horizontal track. Calculate the net force F acting on the object.`,
        variablesGiven: { "Mass (m)": `${m} kg`, "Acceleration (a)": `${a} m/s²` },
        targetVariable: "Net Force (F in Newtons)",
        options: opts,
        correctIndex: correctIdx,
        stepByStepSolution: `1) Identify given values: m = ${m} kg, a = ${a} m/s².\n2) Apply formula: F = m * a = ${m} * ${a} = ${f} N.`,
        verifiedSource: { title: "NIST Physical Constants Repository", url: "https://physics.nist.gov" }
      };
    }

    if (picked === "ohm") {
      const R = (Math.floor(Math.random() * 8) + 2) * 5; // 10..45 Ω
      const I = Math.floor(Math.random() * 5) + 2; // 2..6 A
      const P = I * I * R;
      const opts = finalizeOptions([
        `${P} W`,
        `${I * R} W`,
        `${P * 2} W`,
        `${Math.round(P / 2)} W`
      ]);

      return {
        id: `f-dyn-phys-ohm-${ts}`,
        formulaName: "Joule's Law & Electrical Power",
        formulaLatex: "P = I^2 \\cdot R",
        problemStatement: `A circuit resistor with resistance R = ${R} Ω carries a steady direct current I = ${I} A. What is the rate of electrical energy dissipated as thermal power P?`,
        variablesGiven: { "Resistance (R)": `${R} Ω`, "Current (I)": `${I} A` },
        targetVariable: "Dissipated Power (P in Watts)",
        options: opts,
        correctIndex: opts.indexOf(`${P} W`),
        stepByStepSolution: `1) P = I² * R.\n2) P = (${I})² * ${R} = ${I * I} * ${R} = ${P} Watts.`,
        verifiedSource: { title: "HyperPhysics Electrical Power", url: "http://hyperphysics.phy-astr.gsu.edu" }
      };
    }

    // Kinetic Energy
    const m = Math.floor(Math.random() * 10) + 2; // 2..11 kg
    const v = (Math.floor(Math.random() * 6) + 2) * 2; // 4..14 m/s
    const ke = 0.5 * m * v * v;
    const opts = finalizeOptions([
      `${ke} J`,
      `${m * v} J`,
      `${ke * 2} J`,
      `${ke / 2} J`
    ]);

    return {
      id: `f-dyn-phys-ke-${ts}`,
      formulaName: "Translational Kinetic Energy",
      formulaLatex: "E_k = \\frac{1}{2} m v^2",
      problemStatement: `A projectile of mass m = ${m} kg moves with uniform speed v = ${v} m/s. Calculate its total translational kinetic energy.`,
      variablesGiven: { "Mass (m)": `${m} kg`, "Velocity (v)": `${v} m/s` },
      targetVariable: "Kinetic Energy (Ek in Joules)",
      options: opts,
      correctIndex: opts.indexOf(`${ke} J`),
      stepByStepSolution: `1) Ek = 0.5 * m * v².\n2) Ek = 0.5 * ${m} * (${v})² = 0.5 * ${m} * ${v * v} = ${ke} Joules.`,
      verifiedSource: { title: "Khan Academy Physics Energy", url: "https://www.khanacademy.org" }
    };
  }

  if (subject === "Chemistry") {
    const moles = (Math.floor(Math.random() * 8) + 1) * 0.25; // 0.25..2.0 moles
    const volL = (Math.floor(Math.random() * 4) + 1) * 0.25; // 0.25..1.0 L
    const M = parseFloat((moles / volL).toFixed(2));

    const opts = finalizeOptions([
      `${M} M`,
      `${parseFloat((M * 2).toFixed(2))} M`,
      `${parseFloat((M / 2).toFixed(2))} M`,
      `${parseFloat((moles * volL).toFixed(2))} M`
    ]);

    return {
      id: `f-dyn-chem-${ts}`,
      formulaName: "Solution Molarity Equation",
      formulaLatex: "M = \\frac{n_{\\text{solute}}}{V_{\\text{solution} (L)}}",
      problemStatement: `A chemistry student dissolves ${moles} moles of Sodium Chloride (NaCl) in water to make a total solution volume of ${volL * 1000} mL (${volL} L). What is the molar concentration (Molarity) of the solution?`,
      variablesGiven: { "Moles of Solute (n)": `${moles} mol`, "Volume (V)": `${volL} L` },
      targetVariable: "Molarity (M in mol/L)",
      options: opts,
      correctIndex: opts.indexOf(`${M} M`),
      stepByStepSolution: `1) Formula: M = n / V.\n2) M = ${moles} / ${volL} = ${M} M.`,
      verifiedSource: { title: "IUPAC Gold Book Concentration", url: "https://goldbook.iupac.org" }
    };
  }

  if (subject === "Mathematics") {
    // Random quadratic roots
    const r1 = Math.floor(Math.random() * 6) + 1; // 1..6
    const r2 = Math.floor(Math.random() * 6) + 1; // 1..6
    const b = -(r1 + r2);
    const c = r1 * r2;

    const correctAns = `x = ${Math.min(r1, r2)} and x = ${Math.max(r1, r2)}`;
    const opts = finalizeOptions([
      correctAns,
      `x = ${r1 + 1} and x = ${r2 + 2}`,
      `x = -${r1} and x = -${r2}`,
      `x = 0 and x = ${b}`
    ]);

    return {
      id: `f-dyn-math-${ts}`,
      formulaName: "Quadratic Equation Roots",
      formulaLatex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
      problemStatement: `Find the real roots x for the quadratic equation: x² ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}x + ${c} = 0.`,
      variablesGiven: { a: "1", b: `${b}`, c: `${c}` },
      targetVariable: "Roots (x)",
      options: opts,
      correctIndex: opts.indexOf(correctAns),
      stepByStepSolution: `1) Factor polynomial: (x - ${r1})(x - ${r2}) = 0.\n2) Set factors to 0: x = ${r1} or x = ${r2}.`,
      verifiedSource: { title: "Wolfram MathWorld Quadratics", url: "https://mathworld.wolfram.com" }
    };
  }

  if (subject === "Biology") {
    // Hardy Weinberg carrier calculation
    const qSqList = [0.04, 0.09, 0.16, 0.25, 0.36, 0.49];
    const qSq = qSqList[Math.floor(Math.random() * qSqList.length)];
    const q = Math.sqrt(qSq);
    const p = parseFloat((1 - q).toFixed(2));
    const carrier2pq = parseFloat((2 * p * q).toFixed(2));

    const opts = finalizeOptions([
      `${carrier2pq} (${Math.round(carrier2pq * 100)}%)`,
      `${qSq} (${Math.round(qSq * 100)}%)`,
      `${parseFloat((p * p).toFixed(2))} (${Math.round(p * p * 100)}%)`,
      `${parseFloat((q * 2).toFixed(2))} (${Math.round(q * 2 * 100)}%)`
    ]);

    const correctAns = `${carrier2pq} (${Math.round(carrier2pq * 100)}%)`;

    return {
      id: `f-dyn-bio-${ts}`,
      formulaName: "Hardy-Weinberg Heterozygous Carrier Frequency",
      formulaLatex: "p^2 + 2pq + q^2 = 1 \\quad (p + q = 1)",
      problemStatement: `In a genetic population in Hardy-Weinberg equilibrium, ${Math.round(qSq * 100)}% of individuals express a recessive trait (q² = ${qSq}). What is the frequency of heterozygous carriers (2pq)?`,
      variablesGiven: { "Recessive Frequency (q²)": `${qSq}` },
      targetVariable: "Heterozygous Frequency (2pq)",
      options: opts,
      correctIndex: opts.indexOf(correctAns),
      stepByStepSolution: `1) q = √${qSq} = ${q}.\n2) p = 1 - q = 1 - ${q} = ${p}.\n3) 2pq = 2 * ${p} * ${q} = ${carrier2pq} (${Math.round(carrier2pq * 100)}%).`,
      verifiedSource: { title: "Nature Education Genetics", url: "https://www.nature.com/scitable" }
    };
  }

  if (subject === "Computer Science") {
    const cidrs = [26, 27, 28, 29, 30];
    const cidr = cidrs[Math.floor(Math.random() * cidrs.length)];
    const hostBits = 32 - cidr;
    const totalIPs = Math.pow(2, hostBits);
    const usable = totalIPs - 2;

    const opts = finalizeOptions([
      `${usable} usable hosts`,
      `${totalIPs} usable hosts`,
      `${usable + 4} usable hosts`,
      `${Math.max(2, usable - 6)} usable hosts`
    ]);

    const correctAns = `${usable} usable hosts`;

    return {
      id: `f-dyn-cs-${ts}`,
      formulaName: "Subnet Usable Host Count Formula",
      formulaLatex: "\\text{Usable Hosts} = 2^{(32 - \\text{CIDR})} - 2",
      problemStatement: `A network administrator configures a IPv4 subnet with mask /${cidr}. How many usable host IP addresses are available in this subnet?`,
      variablesGiven: { "CIDR Mask": `/${cidr}` },
      targetVariable: "Usable Host IP Count",
      options: opts,
      correctIndex: opts.indexOf(correctAns),
      stepByStepSolution: `1) Host bits = 32 - ${cidr} = ${hostBits} bits.\n2) Total IP addresses = 2^${hostBits} = ${totalIPs}.\n3) Usable host IPs = ${totalIPs} - 2 (subtracting Network ID & Broadcast IP) = ${usable} hosts.`,
      verifiedSource: { title: "Cisco Networking Academy Subnetting", url: "https://www.netacad.com" }
    };
  }

  // Economics PED
  const pctPrice = (Math.floor(Math.random() * 3) + 1) * 5; // 5, 10, 15 %
  const mult = Math.floor(Math.random() * 3) + 1.5; // 1.5, 2.5, 3.5
  const pctQd = Math.round(pctPrice * mult);
  const ped = parseFloat((pctQd / pctPrice).toFixed(2));

  const opts = finalizeOptions([
    `${ped}`,
    `${parseFloat((ped / 2).toFixed(2))}`,
    `${parseFloat((1 / ped).toFixed(2))}`,
    `${parseFloat((ped + 1.2).toFixed(2))}`
  ]);

  const correctAns = `${ped}`;

  return {
    id: `f-dyn-econ-${ts}`,
    formulaName: "Price Elasticity of Demand (PED)",
    formulaLatex: "\\text{PED} = \\frac{\\% \\Delta Q_d}{\\% \\Delta P}",
    problemStatement: `Suppose a ${pctPrice}% drop in the retail price of tablets causes a ${pctQd}% increase in quantity demanded. Calculate the absolute magnitude of the Price Elasticity of Demand (PED).`,
    variablesGiven: { "% Change in Price": `-${pctPrice}%`, "% Change in Qd": `+${pctQd}%` },
    targetVariable: "Price Elasticity of Demand (PED)",
    options: opts,
    correctIndex: opts.indexOf(correctAns),
    stepByStepSolution: `1) PED = |% Change in Qd| / |% Change in Price|.\n2) PED = ${pctQd}% / ${pctPrice}% = ${ped}.`,
    verifiedSource: { title: "Investopedia Elasticity", url: "https://www.investopedia.com" }
  };
}
