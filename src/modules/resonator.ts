/**
 * Resonator — Index of Dissimilarity engine
 * D = ½ Σ |bᵢ/B − wᵢ/W|
 * VRA Section 2 redistricting defense
 */

export const VIOLATION_THRESHOLD  = 0.60;
export const SEVERE_THRESHOLD     = 0.70;
export const INFLUENCE_THRESHOLD  = 0.40;
export const DILUTION_DELTA       = 0.08;

export interface DemographicUnit {
  id: string;
  name: string;
  total: number;
  black: number;
  white: number;
}

export interface UnitScore extends DemographicUnit {
  blackPct:     number;
  whitePct:     number;
  bFrac:        number;
  wFrac:        number;
  contribution: number;
}

export interface DissimilarityResult {
  D:                          number;
  D_pct:                      number;
  severity:                   Severity;
  exceeds_violation_threshold: boolean;
  exceeds_severe_threshold:   boolean;
  totalBlack:                 number;
  totalWhite:                 number;
  totalUnits:                 number;
  topDilutionUnits:           UnitScore[];
  allUnits:                   UnitScore[];
  legalBasis:                 string[];
  recommendation:             Recommendation;
  irqFired:                   boolean;
}

export interface Severity {
  level: 'LOW' | 'MODERATE' | 'ELEVATED' | 'VIOLATION' | 'SEVERE';
  label: string;
  color: string;
}

export interface Recommendation {
  action:   string;
  urgency:  'STANDARD' | 'ELEVATED' | 'HIGH' | 'IMMEDIATE';
  message:  string;
  steps:    string[];
}

export interface CrackingResult {
  current:                   { blackShare: number; influenceLevel: InfluenceLevel };
  proposed:                  { blackShare: number; influenceLevel: InfluenceLevel };
  shareDelta:                number;
  blackVotersRemoved:        number;
  crossedInfluenceThreshold: boolean;
  significantDrop:           boolean;
  irqFired:                  boolean;
  severity:                  Severity;
  ginglesImpact:             string;
}

export interface InfluenceLevel {
  level: 'MAJORITY' | 'INFLUENCE' | 'COALITION' | 'DILUTED';
  label: string;
  color: string;
}

export function calculateDissimilarityIndex(units: DemographicUnit[]): DissimilarityResult {
  const valid = units.filter(u => u.black >= 0 && u.white >= 0 && u.total > 0);
  const B = valid.reduce((s, u) => s + u.black, 0);
  const W = valid.reduce((s, u) => s + u.white, 0);

  let D = 0;
  const scored: UnitScore[] = valid.map(u => {
    const bFrac = u.black / B;
    const wFrac = u.white / W;
    const contribution = Math.abs(bFrac - wFrac);
    D += contribution;
    return {
      ...u,
      blackPct:     parseFloat((u.black / u.total * 100).toFixed(1)),
      whitePct:     parseFloat((u.white / u.total * 100).toFixed(1)),
      bFrac:        parseFloat(bFrac.toFixed(4)),
      wFrac:        parseFloat(wFrac.toFixed(4)),
      contribution: parseFloat(contribution.toFixed(4)),
    };
  });

  D = D / 2;
  scored.sort((a, b) => b.contribution - a.contribution);

  return {
    D:                           parseFloat(D.toFixed(4)),
    D_pct:                       parseFloat((D * 100).toFixed(1)),
    severity:                    classifySeverity(D),
    exceeds_violation_threshold: D > VIOLATION_THRESHOLD,
    exceeds_severe_threshold:    D > SEVERE_THRESHOLD,
    totalBlack:                  B,
    totalWhite:                  W,
    totalUnits:                  valid.length,
    topDilutionUnits:            scored.slice(0, 5),
    allUnits:                    scored,
    legalBasis:                  getLegalBasis(D),
    recommendation:              getRecommendation(D, 0),
    irqFired:                    D > VIOLATION_THRESHOLD,
  };
}

export function detectCracking(
  currentUnits: DemographicUnit[],
  proposedUnits: DemographicUnit[]
): CrackingResult {
  const cBlack = currentUnits.reduce((s, u) => s + u.black, 0);
  const cTotal = currentUnits.reduce((s, u) => s + u.total, 0);
  const cShare = cBlack / cTotal;

  const pBlack = proposedUnits.reduce((s, u) => s + u.black, 0);
  const pTotal = proposedUnits.reduce((s, u) => s + u.total, 0);
  const pShare = pBlack / pTotal;

  const delta = cShare - pShare;
  const crossedInfluence = cShare >= INFLUENCE_THRESHOLD && pShare < INFLUENCE_THRESHOLD;
  const sigDrop = delta >= DILUTION_DELTA;

  return {
    current:                   { blackShare: parseFloat((cShare * 100).toFixed(1)), influenceLevel: classifyInfluence(cShare) },
    proposed:                  { blackShare: parseFloat((pShare * 100).toFixed(1)), influenceLevel: classifyInfluence(pShare) },
    shareDelta:                parseFloat((delta * 100).toFixed(1)),
    blackVotersRemoved:        cBlack - pBlack,
    crossedInfluenceThreshold: crossedInfluence,
    significantDrop:           sigDrop,
    irqFired:                  crossedInfluence || sigDrop,
    severity:                  classifyCrackingSeverity(delta, crossedInfluence),
    ginglesImpact:             crossedInfluence
      ? 'Gingles precondition 1 lost — minority no longer effectively concentrated'
      : sigDrop ? 'Significant dilution — Gingles challenge viable' : 'Below trigger threshold',
  };
}

function classifySeverity(D: number): Severity {
  if (D >= SEVERE_THRESHOLD)    return { level: 'SEVERE',    label: 'Severe dilution — immediate legal action', color: '#A32D2D' };
  if (D >= VIOLATION_THRESHOLD) return { level: 'VIOLATION', label: 'VRA Section 2 threshold exceeded',         color: '#BA7517' };
  if (D >= 0.45)                return { level: 'ELEVATED',  label: 'Elevated — monitor and document',         color: '#854F0B' };
  if (D >= 0.30)                return { level: 'MODERATE',  label: 'Moderate segregation present',            color: '#185FA5' };
  return                               { level: 'LOW',       label: 'Within acceptable range',                 color: '#0F6E56' };
}

function classifyInfluence(share: number): InfluenceLevel {
  if (share >= 0.50) return { level: 'MAJORITY',  label: 'Majority-minority — strongest VRA protection', color: '#0F6E56' };
  if (share >= 0.40) return { level: 'INFLUENCE', label: 'Effective influence — Gingles protected',      color: '#185FA5' };
  if (share >= 0.25) return { level: 'COALITION', label: 'Coalition — some electoral influence',         color: '#BA7517' };
  return                    { level: 'DILUTED',   label: 'Diluted — cannot elect preferred candidates',  color: '#A32D2D' };
}

function classifyCrackingSeverity(delta: number, crossed: boolean): Severity {
  if (crossed)      return { level: 'SEVERE',    label: 'Influence threshold crossed',         color: '#A32D2D' };
  if (delta >= 0.15) return { level: 'VIOLATION', label: 'Severe dilution',                    color: '#A32D2D' };
  if (delta >= 0.08) return { level: 'ELEVATED',  label: 'Significant drop — prepare challenge', color: '#BA7517' };
  return                    { level: 'LOW',       label: 'Within tolerable range',              color: '#0F6E56' };
}

function getLegalBasis(D: number): string[] {
  const bases: string[] = [];
  if (D > 0.45) {
    bases.push('Thornburg v. Gingles (1986) — minority group sufficiently large and geographically compact');
    bases.push('Allen v. Milligan (2023) — VRA Section 2 requires consideration of race in redistricting');
  }
  if (D > VIOLATION_THRESHOLD) {
    bases.push('Louisiana v. Callais (2025) — state-level challenges available');
    bases.push('14th Amendment Equal Protection — intentional racial discrimination in redistricting');
  }
  return bases;
}

function getRecommendation(D: number, _delta: number): Recommendation {
  if (D > SEVERE_THRESHOLD) return {
    action: 'DRAFT_INJUNCTION', urgency: 'IMMEDIATE',
    message: 'D-score exceeds severe threshold. Auto-drafting injunction brief.',
    steps: [
      'File emergency motion for preliminary injunction in federal district court',
      'Request temporary restraining order',
      'Document all affected precincts',
      'Engage NAACP Legal Defense Fund and ACLU Voting Rights Project',
    ],
  };
  if (D > VIOLATION_THRESHOLD) return {
    action: 'PREPARE_CHALLENGE', urgency: 'HIGH',
    message: 'VRA violation threshold exceeded. Prepare legal challenge.',
    steps: [
      'Compile precinct-level demographic evidence',
      'Identify alternative map configurations',
      'File administrative complaint with DOJ Civil Rights Division',
    ],
  };
  return {
    action: 'CONTINUE_MONITORING', urgency: 'STANDARD',
    message: 'Current map within tolerable range. Continue monitoring.',
    steps: ['Maintain demographic baseline records'],
  };
}
