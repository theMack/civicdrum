/**
 * LOJIC Bridge — Address → Precinct resolver
 * Primary: Census Geocoder API (free, no key required)
 * Fallback: neighborhood keyword matching for demo
 *
 * In production: Supabase RPC call to PostGIS precinct lookup
 */

export interface GeocodedAddress {
  address: string;
  lat: number;
  lon: number;
  precinct: string;
  precinctLabel: string;
  neighborhood: string;
  countyFips: string;
  valid: boolean;
}

// Jefferson County neighborhood → precinct mapping for demo
const NEIGHBORHOOD_PRECINCTS: Array<{
  keywords: string[];
  precinct: string;
  label: string;
  neighborhood: string;
}> = [
  {
    keywords: ["russell", "40211", "muhammad ali", "chestnut"],
    precinct: "JC-WA-01",
    label: "West Louisville A — Precinct 1",
    neighborhood: "Russell",
  },
  {
    keywords: ["portland", "market", "40212", "northwestern"],
    precinct: "JC-WA-02",
    label: "West Louisville A — Precinct 2",
    neighborhood: "Portland",
  },
  {
    keywords: ["parkland", "algonquin", "40210"],
    precinct: "JC-WA-03",
    label: "West Louisville A — Precinct 3",
    neighborhood: "Parkland",
  },
  {
    keywords: ["shawnee", "pleasure ridge", "40216"],
    precinct: "JC-WA-04",
    label: "West Louisville A — Precinct 4",
    neighborhood: "Shawnee",
  },
  {
    keywords: ["newburg", "40218", "okolona"],
    precinct: "JC-SE-01",
    label: "Southeast Louisville — Precinct 1",
    neighborhood: "Newburg",
  },
  {
    keywords: ["south louisville", "40214", "iroquois"],
    precinct: "JC-SL-01",
    label: "South Louisville — Precinct 1",
    neighborhood: "South Louisville",
  },
  {
    keywords: ["downtown", "nulu", "40202", "40203", "main street"],
    precinct: "JC-DT-01",
    label: "Downtown — Precinct 1",
    neighborhood: "Downtown",
  },
  {
    keywords: ["highlands", "bardstown", "40204", "40205", "cherokee"],
    precinct: "JC-HI-01",
    label: "Highlands — Precinct 1",
    neighborhood: "Highlands",
  },
  {
    keywords: ["east louisville", "middletown", "40243", "40245", "anchorage"],
    precinct: "JC-EE-01",
    label: "East Louisville — Precinct 1",
    neighborhood: "East Louisville",
  },
  {
    keywords: ["st matthews", "saint matthews", "40207"],
    precinct: "JC-SM-01",
    label: "St. Matthews — Precinct 1",
    neighborhood: "St. Matthews",
  },
  {
    keywords: ["germantown", "schnitzelburg", "shelby park", "40217"],
    precinct: "JC-GT-01",
    label: "Germantown — Precinct 1",
    neighborhood: "Germantown",
  },
  {
    keywords: ["smoketown", "phoenix hill", "40208"],
    precinct: "JC-WA-05",
    label: "West Louisville A — Precinct 5",
    neighborhood: "Smoketown",
  },
];

const DEFAULT_PRECINCT = {
  precinct: "JC-GEN-01",
  label: "Jefferson County — General Precinct",
  neighborhood: "Louisville",
};

/**
 * Resolve an address string to a precinct
 * Uses keyword matching for demo; production uses Census geocoder + PostGIS
 */
export async function resolveAddressToPrecinct(
  address: string,
): Promise<GeocodedAddress> {
  const normalized = address.toLowerCase().trim();

  // Try Census Geocoder (free, no key)
  try {
    const censusResult = await tryCensusGeocoder(address);
    if (censusResult) return censusResult;
  } catch {
    // Fall through to keyword matching
  }

  // Keyword matching fallback
  for (const entry of NEIGHBORHOOD_PRECINCTS) {
    if (entry.keywords.some((k) => normalized.includes(k))) {
      return {
        address,
        lat: 38.2527,
        lon: -85.7585,
        precinct: entry.precinct,
        precinctLabel: entry.label,
        neighborhood: entry.neighborhood,
        countyFips: "21111",
        valid: true,
      };
    }
  }

  // Default — still valid, gets full Jefferson County ballot
  return {
    address,
    lat: 38.2527,
    lon: -85.7585,
    precinct: DEFAULT_PRECINCT.precinct,
    precinctLabel: DEFAULT_PRECINCT.label,
    neighborhood: DEFAULT_PRECINCT.neighborhood,
    countyFips: "21111",
    valid: true,
  };
}

async function tryCensusGeocoder(
  address: string,
): Promise<GeocodedAddress | null> {
  const encoded = encodeURIComponent(address + ", Louisville, KY");
  const url = `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=${encoded}&benchmark=Public_AR_Current&format=json`;

  const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) return null;

  const data = await res.json();
  const matches = data?.result?.addressMatches;
  if (!matches || matches.length === 0) return null;

  const match = matches[0];
  const lat = parseFloat(match.coordinates.y);
  const lon = parseFloat(match.coordinates.x);

  // Match to precinct by lat/lon proximity (simplified for demo)
  const precinct = matchLatLonToPrecinct(lat, lon);

  return {
    address: match.matchedAddress,
    lat,
    lon,
    precinct: precinct.precinct,
    precinctLabel: precinct.label,
    neighborhood: precinct.neighborhood,
    countyFips: "21111",
    valid: true,
  };
}

function matchLatLonToPrecinct(
  lat: number,
  lon: number,
): typeof DEFAULT_PRECINCT {
  // West Louisville: roughly west of -85.78, north of 38.22
  if (lon < -85.78 && lat > 38.22)
    return {
      precinct: "JC-WA-01",
      label: "West Louisville A — Precinct 1",
      neighborhood: "West Louisville",
    };
  // Downtown: roughly -85.76 to -85.74, 38.24 to 38.26
  if (lon > -85.76 && lon < -85.74 && lat > 38.24)
    return {
      precinct: "JC-DT-01",
      label: "Downtown — Precinct 1",
      neighborhood: "Downtown",
    };
  // South: below 38.21
  if (lat < 38.21)
    return {
      precinct: "JC-SL-01",
      label: "South Louisville — Precinct 1",
      neighborhood: "South Louisville",
    };
  // East: east of -85.68
  if (lon > -85.68)
    return {
      precinct: "JC-EE-01",
      label: "East Louisville — Precinct 1",
      neighborhood: "East Louisville",
    };
  return DEFAULT_PRECINCT;
}
