export type NoaaStatus = "dates" | "no-freeze-normal" | "year-round-risk";
export interface NoaaStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  elevationM: number;
  status: NoaaStatus | "missing";
  spring: (string | null)[];
  fall: (string | null)[];
  occurrence: string;
  season: string;
  quality: string[][];
}
export interface NoaaMatch {
  status: NoaaStatus | "no-coordinate" | "no-valid-station-within-50km" | "data-load-error";
  stationId?: string;
  distanceKm?: number;
  lat?: number;
  lon?: number;
  station?: NoaaStation;
}
let stations: Record<string, NoaaStation> | undefined;
const shards = new Map<string, Record<string, NoaaMatch>>();
export async function lookupNoaa(zip: string): Promise<NoaaMatch> {
  try {
    let shard = shards.get(zip[0]);
    if (!shard) {
      const response = await fetch(`/data/noaa/${zip[0]}.json`, { cache: "force-cache" });
      if (!response.ok) throw new Error("NOAA_DATA_LOAD");
      shard = await response.json() as Record<string, NoaaMatch>;
      shards.set(zip[0], shard);
    }
    const match = shard[zip];
    if (!match) return { status: "data-load-error" };
    if (!match.stationId) return match;
    if (!stations) {
      const response = await fetch("/data/noaa/stations.json", { cache: "force-cache" });
      if (!response.ok) throw new Error("NOAA_DATA_LOAD");
      stations = await response.json() as Record<string, NoaaStation>;
    }
    const station = stations[match.stationId];
    if (!station || station.status !== match.status) throw new Error("NOAA_STATION_MISSING");
    return { ...match, station };
  } catch {
    // Never relabel a network failure as a climatological absence of freeze.
    return { status: "data-load-error" };
  }
}
export function noaaSource(match?: NoaaMatch): string {
  const s = match?.station;
  if (s) return `NOAA NCEI 1991–2020 · ≤32°F · ${s.id} (${s.name}) · ${match.distanceKm?.toFixed(1)} km from ZIP center · station elevation ${s.elevationM} m · ${s.status === "dates" ? "50% freeze probability dates" : s.status === "no-freeze-normal" ? "No annual freeze occurrence in normals (not a guarantee)" : "Year-round freeze risk; too cold to compute"}`;
  const reason = match?.status === "no-coordinate" ? "ZIP coordinate unavailable" : match?.status === "no-valid-station-within-50km" ? "No usable NOAA station within 50 km" : match?.status === "data-load-error" ? "NOAA static data unavailable; retry lookup" : "No station lookup applied";
  return `Zone-level rough estimate fallback · ${reason}`;
}
