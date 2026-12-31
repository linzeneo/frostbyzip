"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CROPS } from "./crops";
import { getNoaaDates, getZoneDatesForYear, lookupZipFrostData, isValidIsoDate, ZONE_FROST_PROFILES, type UsdaZone, type ZipLookupResult } from "./frost-data";
import { noaaSource, type NoaaMatch } from "./noaa";

export const PLANNER_KEY = "fbz_planner_v1_1";
export interface PlannerState {
  zip: string;
  zone: UsdaZone;
  lastFrostIso: string;
  isCustom: boolean;
  isExample: boolean;
  selectedIds: string[];
  noaa?: NoaaMatch;
}
export const DEFAULT_PLAN: PlannerState = {
  zip: "10001", zone: "7b", lastFrostIso: getZoneDatesForYear("7b").lastSpringFrostIso,
  isCustom: false, isExample: true, selectedIds: CROPS.filter(c => c.defaultSelected).map(c => c.id),
};
export function restorePlan(raw: string | null): PlannerState {
  try {
    const p = JSON.parse(raw || "null");
    if (!p || typeof p.zip !== "string" || typeof p.lastFrostIso !== "string" || !Object.hasOwn(ZONE_FROST_PROFILES, p.zone) || !/^(?:\d{5})?$/.test(p.zip) ||
        typeof p.isCustom !== "boolean" || typeof p.isExample !== "boolean" ||
        !Array.isArray(p.selectedIds) || !p.selectedIds.every((id: unknown) => CROPS.some(c => c.id === id))) return DEFAULT_PLAN;
    if (p.noaa) {
      if (!["dates", "no-freeze-normal", "year-round-risk", "no-coordinate", "no-valid-station-within-50km", "data-load-error"].includes(p.noaa.status)) return DEFAULT_PLAN;
      const s = p.noaa.station;
      if (["dates", "no-freeze-normal", "year-round-risk"].includes(p.noaa.status) && (!s || s.id !== p.noaa.stationId || s.status !== p.noaa.status || !Number.isFinite(p.noaa.distanceKm) || p.noaa.distanceKm < 0 || p.noaa.distanceKm > 50 || !Array.isArray(s.spring) || !Array.isArray(s.fall) || s.spring.length !== 3 || s.fall.length !== 3 || [...s.spring, ...s.fall].some(d => d !== null && (typeof d !== "string" || !isValidIsoDate(`2000-${d}`))))) return DEFAULT_PLAN;
      if (s && !["dates", "no-freeze-normal", "year-round-risk"].includes(p.noaa.status)) return DEFAULT_PLAN;
    }
    const base = getNoaaDates(p.noaa, p.zone);
    if (p.isCustom ? !isValidIsoDate(p.lastFrostIso) : p.lastFrostIso !== base.lastSpringFrostIso) return DEFAULT_PLAN;
    return p;
  } catch { return DEFAULT_PLAN; }
}
let snapshot = DEFAULT_PLAN;
const listeners = new Set<() => void>();
function readStoredPlan() {
  try { snapshot = restorePlan(localStorage.getItem(PLANNER_KEY)); } catch { /* keep in-memory plan */ }
}
function emit() { for (const notify of listeners) notify(); }
function subscribe(notify: () => void) {
  if (listeners.size === 0) readStoredPlan();
  listeners.add(notify);
  const onStorage = (event: StorageEvent) => {
    if (event.key === PLANNER_KEY || event.key === null) { readStoredPlan(); emit(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(notify); window.removeEventListener("storage", onStorage); };
}
function update(patch: Partial<PlannerState>) {
  snapshot = { ...snapshot, ...patch };
  try { localStorage.setItem(PLANNER_KEY, JSON.stringify(snapshot)); } catch { /* in-memory fallback */ }
  emit();
}
export function usePlanner() {
  const plan = useSyncExternalStore(subscribe, () => snapshot, () => DEFAULT_PLAN);
  const dates = getNoaaDates(plan.noaa, plan.zone);
  useEffect(() => {
    if (!plan.zip || plan.noaa) return;
    let current = true;
    lookupZipFrostData(plan.zip).then(result => {
      if (current && snapshot.zip === result.zip && !snapshot.noaa) update({ zone: result.zone, noaa: result.noaa, ...snapshot.isCustom ? {} : { lastFrostIso: result.lastSpringFrostIso } });
    }).catch(() => { /* explicit lookup provides errors */ });
    return () => { current = false; };
  }, [plan.zip, plan.noaa]);
  const baseSource = noaaSource(plan.noaa);
  const source = `${plan.isCustom ? "Custom planning date · Baseline: " : ""}${plan.isExample ? "Example ZIP 10001 · " : ""}${baseSource}`;
  return {
    plan, dates, update,
    applyLookup: (result: ZipLookupResult) => update({ zip: result.zip, zone: result.zone, noaa: result.noaa, lastFrostIso: result.lastSpringFrostIso, isCustom: false, isExample: false }),
    setDate: (value: string | ((previous: string) => string)) => {
      if (typeof value === "function" && !plan.lastFrostIso) return;
      const next = typeof value === "function" ? value(plan.lastFrostIso) : value;
      if (isValidIsoDate(next)) update({ lastFrostIso: next, isCustom: true });
    },
    source,
    exportContext: { zip: plan.zip, zone: plan.zone, lastFrostIso: plan.lastFrostIso, source: plan.isCustom ? "custom" as const : plan.noaa?.station ? "noaa" as const : "zone-estimate" as const, sourceDetail: source, isExample: plan.isExample },
  };
}
