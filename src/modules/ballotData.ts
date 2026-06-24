/**
 * Jefferson County, Kentucky — November 2026 Ballot Data
 * Precinct-level race assignments
 * Races are assigned by district — voter's precinct determines which appear
 */

export interface Candidate {
  name: string;
  party: "Democratic" | "Republican" | "Independent" | "Nonpartisan";
  incumbent?: boolean;
}

export interface Race {
  id: string;
  office: string;
  district?: string;
  type: "federal" | "state" | "local" | "judicial" | "amendment";
  candidates: Candidate[];
  plainLanguage: string; // fallback description if Claude API unavailable
}

export interface Amendment {
  id: string;
  title: string;
  number: string;
  type: "amendment";
  plainLanguage: string;
}

// Statewide races — every Jefferson County voter sees these
export const STATEWIDE_RACES: Race[] = [
  {
    id: "ky-us-senate",
    office: "U.S. Senate — Kentucky",
    type: "federal",
    candidates: [
      { name: "Mitch McConnell", party: "Republican", incumbent: true },
      { name: "TBD Democratic Nominee", party: "Democratic" },
    ],
    plainLanguage:
      "This race decides who represents Kentucky in the United States Senate in Washington D.C. The Senate votes on federal laws, judges, and treaties. You are choosing one person to serve a six-year term.",
  },
  {
    id: "ky-gov",
    office: "Kentucky Governor",
    type: "state",
    candidates: [
      { name: "Andy Beshear", party: "Democratic", incumbent: true },
      { name: "TBD Republican Nominee", party: "Republican" },
    ],
    plainLanguage:
      "This race decides who runs the state of Kentucky. The Governor is the highest elected official in Kentucky. They sign or veto state laws, manage the state budget, and lead the state government. You are choosing one person to serve a four-year term.",
  },
  {
    id: "ky-ag",
    office: "Kentucky Attorney General",
    type: "state",
    candidates: [
      { name: "Russell Coleman", party: "Republican", incumbent: true },
      { name: "TBD Democratic Nominee", party: "Democratic" },
    ],
    plainLanguage:
      "The Attorney General is Kentucky's top lawyer. They represent the state in court, enforce consumer protection laws, and investigate fraud. You are choosing one person to serve a four-year term.",
  },
  {
    id: "ky-sos",
    office: "Kentucky Secretary of State",
    type: "state",
    candidates: [
      { name: "Michael Adams", party: "Republican", incumbent: true },
      { name: "TBD Democratic Nominee", party: "Democratic" },
    ],
    plainLanguage:
      "The Secretary of State oversees elections in Kentucky. They maintain voting records, manage business registrations, and certify election results. This person directly affects how elections are run in your state.",
  },
];

// Jefferson County local races — all Jefferson County voters
export const JEFFERSON_COUNTY_RACES: Race[] = [
  {
    id: "louisville-mayor",
    office: "Mayor of Louisville Metro",
    type: "local",
    candidates: [
      { name: "Craig Greenberg", party: "Democratic", incumbent: true },
      { name: "TBD Republican Nominee", party: "Republican" },
    ],
    plainLanguage:
      "The Mayor runs Louisville Metro Government. They manage city services like police, fire, parks, and roads. They propose the city budget and lead Louisville's day-to-day operations. This is one of the most important local races on your ballot.",
  },
  {
    id: "metro-council-at-large",
    office: "Louisville Metro Council — At-Large",
    type: "local",
    candidates: [{ name: "TBD Candidates", party: "Nonpartisan" }],
    plainLanguage:
      "Metro Council members make local laws for Louisville. They approve the city budget, set local taxes, and represent neighborhoods. At-large members represent the entire city, not just one district.",
  },
  {
    id: "jefferson-commonwealth-atty",
    office: "Jefferson County Commonwealth's Attorney",
    type: "local",
    candidates: [
      { name: "Gerina Whethers", party: "Democratic", incumbent: true },
      { name: "TBD Republican Nominee", party: "Republican" },
    ],
    plainLanguage:
      "The Commonwealth's Attorney is the chief prosecutor for Jefferson County. They decide which criminal cases go to trial and represent the government in serious crimes. This person has major influence over how criminal justice works in Louisville.",
  },
  {
    id: "jefferson-circuit-judge",
    office: "Jefferson Circuit Court Judge",
    type: "judicial",
    candidates: [{ name: "TBD Candidates", party: "Nonpartisan" }],
    plainLanguage:
      "Circuit Court judges hear serious criminal cases and major civil lawsuits in Jefferson County. They are elected to eight-year terms. Judges must be nonpartisan on the ballot, but their decisions affect how justice is applied in your community.",
  },
];

// Kentucky constitutional amendments — statewide
export const AMENDMENTS: Amendment[] = [
  {
    id: "ky-amend-1",
    title: "Amendment 1 — Voter Citizenship Requirement",
    number: "1",
    type: "amendment",
    plainLanguage:
      "This amendment would add language to the Kentucky Constitution stating that only United States citizens can vote in Kentucky elections. Currently, federal law already requires citizenship to vote in federal elections. A YES vote adds this to the state constitution. A NO vote keeps the constitution as it is. Read the full text carefully before deciding.",
  },
  {
    id: "ky-amend-2",
    title: "Amendment 2 — School Choice",
    number: "2",
    type: "amendment",
    plainLanguage:
      "This amendment would allow the Kentucky state government to use public money to pay for students to attend private schools. Currently, the state constitution only allows public money to go to public schools. A YES vote allows public funding for private schools. A NO vote keeps public money in public schools only.",
  },
];

// District-specific congressional races by precinct prefix
// Jefferson County spans KY-3 entirely
export const CONGRESSIONAL_RACE: Race = {
  id: "ky-3-congress",
  office: "U.S. House of Representatives — Kentucky 3rd District",
  district: "KY-3",
  type: "federal",
  candidates: [
    { name: "Morgan McGarvey", party: "Democratic", incumbent: true },
    { name: "TBD Republican Nominee", party: "Republican" },
  ],
  plainLanguage:
    "This race decides who represents Louisville in the United States House of Representatives in Washington D.C. Your representative votes on federal laws, the federal budget, and national issues. You are choosing one person to serve a two-year term.",
};

// State House races by district number
export const STATE_HOUSE_RACES: Record<number, Race> = {
  35: {
    id: "ky-house-35",
    office: "Kentucky House of Representatives — District 35",
    district: "KY House 35",
    type: "state",
    candidates: [{ name: "TBD Candidates", party: "Democratic" }],
    plainLanguage:
      "Your state representative works in Frankfort and votes on Kentucky laws. They handle issues that affect your daily life — schools, roads, healthcare, and local funding. You are choosing one person to serve a two-year term.",
  },
  43: {
    id: "ky-house-43",
    office: "Kentucky House of Representatives — District 43",
    district: "KY House 43",
    type: "state",
    candidates: [{ name: "TBD Candidates", party: "Democratic" }],
    plainLanguage:
      "Your state representative works in Frankfort and votes on Kentucky laws. They handle issues that affect your daily life — schools, roads, healthcare, and local funding. You are choosing one person to serve a two-year term.",
  },
};

/**
 * Build full ballot for a given precinct
 * In production this queries Supabase with real precinct data
 */
export function getBallotForPrecinct(precinctId: string): (Race | Amendment)[] {
  const ballot: (Race | Amendment)[] = [];

  // Everyone in Jefferson County gets these
  ballot.push(CONGRESSIONAL_RACE);
  ballot.push(...STATEWIDE_RACES);
  ballot.push(...JEFFERSON_COUNTY_RACES);
  ballot.push(...AMENDMENTS);

  // Add state house race based on precinct prefix
  const districtNum = getStateHouseDistrict(precinctId);
  if (districtNum && STATE_HOUSE_RACES[districtNum]) {
    ballot.splice(1, 0, STATE_HOUSE_RACES[districtNum]);
  }

  return ballot;
}

function getStateHouseDistrict(precinctId: string): number | null {
  // In production: query Supabase precinct → district mapping
  // For demo: derive from precinct prefix
  const prefix = precinctId.toLowerCase();
  if (
    prefix.includes("west") ||
    prefix.includes("russell") ||
    prefix.includes("portland")
  )
    return 43;
  if (prefix.includes("newburg") || prefix.includes("okolona")) return 35;
  return 43; // Default Jefferson County district
}
