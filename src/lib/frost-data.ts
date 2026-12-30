import { PLANNING_YEAR } from "./site";

export type UsdaZone =
  | "1a" | "1b"
  | "2a" | "2b"
  | "3a" | "3b"
  | "4a" | "4b"
  | "5a" | "5b"
  | "6a" | "6b"
  | "7a" | "7b"
  | "8a" | "8b"
  | "9a" | "9b"
  | "10a" | "10b"
  | "11a" | "11b"
  | "12a" | "12b"
  | "13a" | "13b";

export interface MonthDay {
  month: number; // 1..12
  day: number; // 1..31
}

export interface ZoneFrostProfile {
  zone: UsdaZone;
  minTempF: string;
  lastSpringFrost: MonthDay;
  firstFallFrost: MonthDay;
  frostFree: boolean;
  frostFreeNote?: string;
  exampleCities: string;
}

/**
 * Historical average last spring frost & first fall frost dates by USDA 2023 Plant Hardiness Zone.
 * Derived from NOAA NCEI 1991–2020 U.S. Climate Normals (50% probability 32°F / 0°C freeze thresholds)
 * aligned to USDA 2023 PHZM zones. Zones 10b–13b are rarely or virtually frost-free; their spring date
 * serves as a practical spring planting anchor for warm-season crop timelines.
 */
export const ZONE_FROST_PROFILES: Record<UsdaZone, ZoneFrostProfile> = {
  "1a": {
    zone: "1a",
    minTempF: "-60°F to -55°F",
    lastSpringFrost: { month: 6, day: 15 },
    firstFallFrost: { month: 8, day: 25 },
    frostFree: false,
    exampleCities: "Fort Yukon, AK",
  },
  "1b": {
    zone: "1b",
    minTempF: "-55°F to -50°F",
    lastSpringFrost: { month: 6, day: 10 },
    firstFallFrost: { month: 8, day: 30 },
    frostFree: false,
    exampleCities: "Fairbanks Outskirts, AK",
  },
  "2a": {
    zone: "2a",
    minTempF: "-50°F to -45°F",
    lastSpringFrost: { month: 6, day: 5 },
    firstFallFrost: { month: 9, day: 5 },
    frostFree: false,
    exampleCities: "Interior Alaska",
  },
  "2b": {
    zone: "2b",
    minTempF: "-45°F to -40°F",
    lastSpringFrost: { month: 5, day: 30 },
    firstFallFrost: { month: 9, day: 10 },
    frostFree: false,
    exampleCities: "Fairbanks, AK",
  },
  "3a": {
    zone: "3a",
    minTempF: "-40°F to -35°F",
    lastSpringFrost: { month: 5, day: 25 },
    firstFallFrost: { month: 9, day: 15 },
    frostFree: false,
    exampleCities: "International Falls, MN",
  },
  "3b": {
    zone: "3b",
    minTempF: "-35°F to -30°F",
    lastSpringFrost: { month: 5, day: 18 },
    firstFallFrost: { month: 9, day: 22 },
    frostFree: false,
    exampleCities: "Grand Forks, ND; Presque Isle, ME",
  },
  "4a": {
    zone: "4a",
    minTempF: "-30°F to -25°F",
    lastSpringFrost: { month: 5, day: 15 },
    firstFallFrost: { month: 9, day: 28 },
    frostFree: false,
    exampleCities: "Fargo, ND; Duluth, MN",
  },
  "4b": {
    zone: "4b",
    minTempF: "-25°F to -20°F",
    lastSpringFrost: { month: 5, day: 10 },
    firstFallFrost: { month: 10, day: 4 },
    frostFree: false,
    exampleCities: "Bozeman, MT; Eau Claire, WI",
  },
  "5a": {
    zone: "5a",
    minTempF: "-20°F to -15°F",
    lastSpringFrost: { month: 5, day: 5 },
    firstFallFrost: { month: 10, day: 10 },
    frostFree: false,
    exampleCities: "Minneapolis, MN; Anchorage, AK",
  },
  "5b": {
    zone: "5b",
    minTempF: "-15°F to -10°F",
    lastSpringFrost: { month: 4, day: 30 },
    firstFallFrost: { month: 10, day: 15 },
    frostFree: false,
    exampleCities: "Madison, WI; Des Moines, IA; Burlington, VT",
  },
  "6a": {
    zone: "6a",
    minTempF: "-10°F to -5°F",
    lastSpringFrost: { month: 4, day: 24 },
    firstFallFrost: { month: 10, day: 18 },
    frostFree: false,
    exampleCities: "Denver, CO; Detroit, MI; Buffalo, NY",
  },
  "6b": {
    zone: "6b",
    minTempF: "-5°F to 0°F",
    lastSpringFrost: { month: 4, day: 18 },
    firstFallFrost: { month: 10, day: 22 },
    frostFree: false,
    exampleCities: "Chicago, IL; Pittsburgh, PA; Columbus, OH",
  },
  "7a": {
    zone: "7a",
    minTempF: "0°F to 5°F",
    lastSpringFrost: { month: 4, day: 14 },
    firstFallFrost: { month: 10, day: 27 },
    frostFree: false,
    exampleCities: "Boston, MA; St. Louis, MO; Salt Lake City, UT",
  },
  "7b": {
    zone: "7b",
    minTempF: "5°F to 10°F",
    lastSpringFrost: { month: 4, day: 8 },
    firstFallFrost: { month: 11, day: 3 },
    frostFree: false,
    exampleCities: "New York City, NY; Philadelphia, PA; Washington, DC",
  },
  "8a": {
    zone: "8a",
    minTempF: "10°F to 15°F",
    lastSpringFrost: { month: 3, day: 28 },
    firstFallFrost: { month: 11, day: 10 },
    frostFree: false,
    exampleCities: "Atlanta, GA; Raleigh, NC; Charlotte, NC",
  },
  "8b": {
    zone: "8b",
    minTempF: "15°F to 20°F",
    lastSpringFrost: { month: 3, day: 18 },
    firstFallFrost: { month: 11, day: 18 },
    frostFree: false,
    exampleCities: "Dallas, TX; Portland, OR; Charleston, SC",
  },
  "9a": {
    zone: "9a",
    minTempF: "20°F to 25°F",
    lastSpringFrost: { month: 3, day: 6 },
    firstFallFrost: { month: 11, day: 26 },
    frostFree: false,
    exampleCities: "Austin, TX; Seattle, WA; Savannah, GA",
  },
  "9b": {
    zone: "9b",
    minTempF: "25°F to 30°F",
    lastSpringFrost: { month: 2, day: 20 },
    firstFallFrost: { month: 12, day: 5 },
    frostFree: false,
    exampleCities: "Houston, TX; Sacramento, CA; Orlando, FL",
  },
  "10a": {
    zone: "10a",
    minTempF: "30°F to 35°F",
    lastSpringFrost: { month: 2, day: 5 },
    firstFallFrost: { month: 12, day: 15 },
    frostFree: false,
    exampleCities: "Tampa, FL; Phoenix, AZ; Oakland, CA",
  },
  "10b": {
    zone: "10b",
    minTempF: "35°F to 40°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 28 },
    frostFree: true,
    frostFreeNote:
      "Rarely freezes (0–2 light frosts in a typical decade). Feb 1 is used as a practical spring planting anchor; grow cool-season greens from fall through early spring.",
    exampleCities: "Los Angeles, CA; San Diego, CA; Fort Lauderdale, FL",
  },
  "11a": {
    zone: "11a",
    minTempF: "40°F to 45°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 31 },
    frostFree: true,
    frostFreeNote:
      "Virtually frost-free year-round. Dates below anchor to a Feb 1 spring warm-season window; avoid peak summer heat for tomatoes and cool-season crops.",
    exampleCities: "Miami, FL; Honolulu Outskirts, HI",
  },
  "11b": {
    zone: "11b",
    minTempF: "45°F to 50°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 31 },
    frostFree: true,
    frostFreeNote:
      "Virtually frost-free subtropical climate. Use Feb 1 as your spring warm-season target and shift cool-season crops to Oct–Feb.",
    exampleCities: "Key West, FL; Coastal Hawaii",
  },
  "12a": {
    zone: "12a",
    minTempF: "50°F to 55°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 31 },
    frostFree: true,
    frostFreeNote:
      "Frost-free tropical climate (365-day growing season). Schedule warm-season plantings around wet/dry seasons rather than freeze risk.",
    exampleCities: "Honolulu, HI; Inland Puerto Rico",
  },
  "12b": {
    zone: "12b",
    minTempF: "55°F to 60°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 31 },
    frostFree: true,
    frostFreeNote:
      "Frost-free tropical climate (365-day growing season). Schedule plantings around seasonal heat and rainfall.",
    exampleCities: "San Juan, PR; Coastal Hawaii",
  },
  "13a": {
    zone: "13a",
    minTempF: "60°F to 65°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 31 },
    frostFree: true,
    frostFreeNote:
      "Frost-free tropical climate (365-day growing season). Focus on heat-tolerant varieties and wet/dry season timing.",
    exampleCities: "Coastal Puerto Rico",
  },
  "13b": {
    zone: "13b",
    minTempF: "65°F to 70°F",
    lastSpringFrost: { month: 2, day: 1 },
    firstFallFrost: { month: 12, day: 31 },
    frostFree: true,
    frostFreeNote:
      "Frost-free equatorial/tropical climate (365-day growing season). Plan around rainfall and heat stress.",
    exampleCities: "US Virgin Islands & Warm Coastal PR",
  },
};

export const EXAMPLE_ZIPS = [
  { zip: "10001", label: "10001 NYC", city: "New York, NY", zone: "7b" as UsdaZone },
  { zip: "60601", label: "60601 Chicago", city: "Chicago, IL", zone: "6b" as UsdaZone },
  { zip: "78701", label: "78701 Austin", city: "Austin, TX", zone: "9a" as UsdaZone },
  { zip: "98101", label: "98101 Seattle", city: "Seattle, WA", zone: "9a" as UsdaZone },
  { zip: "80202", label: "80202 Denver", city: "Denver, CO", zone: "6a" as UsdaZone },
] as const;

export const MAIN_CALENDAR_ZONES: UsdaZone[] = [
  "3a", "3b", "4a", "4b", "5a", "5b", "6a", "6b",
  "7a", "7b", "8a", "8b", "9a", "9b", "10a", "10b",
];

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function toIsoDate(year: number, month: number, day: number): string {
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) {
    return { year: PLANNING_YEAR, month: 4, day: 15 };
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function isoToUtcMs(iso: string): number {
  const { year, month, day } = parseIsoDate(iso);
  return Date.UTC(year, month - 1, day);
}

export function utcMsToIso(ms: number): string {
  const d = new Date(ms);
  return toIsoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function addDays(iso: string, deltaDays: number): string {
  const ms = isoToUtcMs(iso) + deltaDays * 86_400_000;
  return utcMsToIso(ms);
}

export function diffDays(startIso: string, endIso: string): number {
  return Math.round((isoToUtcMs(endIso) - isoToUtcMs(startIso)) / 86_400_000);
}

export function formatShortDate(iso: string): string {
  const { month, day } = parseIsoDate(iso);
  return `${MONTHS_SHORT[month - 1]} ${day}`;
}

export function formatLongDate(iso: string, includeYear = true): string {
  const { year, month, day } = parseIsoDate(iso);
  return includeYear
    ? `${MONTHS_LONG[month - 1]} ${day}, ${year}`
    : `${MONTHS_LONG[month - 1]} ${day}`;
}

export function formatDateRange(startIso: string, endIso: string): string {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  if (s.month === e.month && s.year === e.year) {
    return `${MONTHS_SHORT[s.month - 1]} ${s.day}–${e.day}`;
  }
  return `${MONTHS_SHORT[s.month - 1]} ${s.day} – ${MONTHS_SHORT[e.month - 1]} ${e.day}`;
}

export function getZoneDatesForYear(zone: UsdaZone, year = PLANNING_YEAR) {
  const profile = ZONE_FROST_PROFILES[zone];
  const lastSpringFrostIso = toIsoDate(
    year,
    profile.lastSpringFrost.month,
    profile.lastSpringFrost.day
  );
  const firstFallFrostIso = toIsoDate(
    year,
    profile.firstFallFrost.month,
    profile.firstFallFrost.day
  );
  const growingSeasonDays = profile.frostFree
    ? 365
    : Math.max(0, diffDays(lastSpringFrostIso, firstFallFrostIso));

  return {
    profile,
    lastSpringFrostIso,
    firstFallFrostIso,
    growingSeasonDays,
  };
}

export interface ZipLookupResult {
  zip: string;
  zone: UsdaZone;
  profile: ZoneFrostProfile;
  lastSpringFrostIso: string;
  firstFallFrostIso: string;
  growingSeasonDays: number;
}

const shardCache = new Map<string, Record<string, string>>();

export function normalizeZipInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 5);
}

export async function lookupZipFrostData(
  rawZip: string,
  year = PLANNING_YEAR
): Promise<ZipLookupResult> {
  const zip = normalizeZipInput(rawZip);
  if (!/^\d{5}$/.test(zip)) {
    throw new Error("INVALID_ZIP");
  }

  const shardKey = zip[0];
  let shard = shardCache.get(shardKey);
  if (!shard) {
    const res = await fetch(`/data/zips/${shardKey}.json`, {
      cache: "force-cache",
    });
    if (!res.ok) {
      throw new Error("DATA_LOAD_ERROR");
    }
    shard = (await res.json()) as Record<string, string>;
    shardCache.set(shardKey, shard);
  }

  const rawZone = shard[zip];
  if (!rawZone || !(rawZone in ZONE_FROST_PROFILES)) {
    throw new Error("ZIP_NOT_FOUND");
  }

  const zone = rawZone as UsdaZone;
  const dates = getZoneDatesForYear(zone, year);

  return {
    zip,
    zone,
    ...dates,
  };
}
