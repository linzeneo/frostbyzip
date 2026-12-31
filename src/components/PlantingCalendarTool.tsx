"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Search } from "lucide-react";
import {
  MAIN_CALENDAR_ZONES,
  ZONE_FROST_PROFILES,
  formatLongDate,
  getZoneDatesForYear,
  lookupZipFrostData,
  normalizeZipInput,
  parseIsoDate,
  type UsdaZone,
} from "@/lib/frost-data";
import { calculateAllCropSchedules } from "@/lib/crops";
import { downloadTextFile, generateIcsCalendar } from "@/lib/exporters";
import { trackEvent } from "@/lib/analytics";
import { PLANNING_YEAR } from "@/lib/site";

const MONTHS_META = [
  { num: 1, name: "January" },
  { num: 2, name: "February" },
  { num: 3, name: "March" },
  { num: 4, name: "April" },
  { num: 5, name: "May" },
  { num: 6, name: "June" },
  { num: 7, name: "July" },
  { num: 8, name: "August" },
  { num: 9, name: "September" },
  { num: 10, name: "October" },
  { num: 11, name: "November" },
  { num: 12, name: "December" },
];

export function overlapsMonth(startIso: string, endIso: string, monthNum: number): boolean {
  const monthStart = `${PLANNING_YEAR}-${String(monthNum).padStart(2, "0")}-01`;
  const monthEnd = new Date(Date.UTC(PLANNING_YEAR, monthNum, 0)).toISOString().slice(0, 10);
  return startIso <= monthEnd && endIso >= monthStart;
}

import { usePlanner } from "@/lib/planner-state";

export function PlantingCalendarTool() {
  const planner = usePlanner();
  const selectedZone = planner.plan.zone;

  const [zipInput, setZipInput] = useState("");
  const [zipMsg, setZipMsg] = useState<string | null>(null);

  useEffect(() => setZipInput(planner.plan.zip), [planner.plan.zip]);
  const zoneDates = { ...planner.dates, lastSpringFrostIso: planner.plan.lastFrostIso };

  const schedules = useMemo(
    () => calculateAllCropSchedules(zoneDates.lastSpringFrostIso).filter(s => planner.plan.selectedIds.includes(s.crop.id)),
    [zoneDates.lastSpringFrostIso, planner.plan.selectedIds]
  );

  const monthlyMatrix = useMemo(() => {
    return MONTHS_META.map((month) => {
      const startIndoors: string[] = [];
      const transplant: string[] = [];
      const directSow: string[] = [];

      for (const s of schedules) {
        if (s.startIndoors && overlapsMonth(s.startIndoors.start, s.startIndoors.end, month.num)) {
          startIndoors.push(s.crop.name);
        }
        if (s.transplant && overlapsMonth(s.transplant.start, s.transplant.end, month.num)) {
          transplant.push(s.crop.name);
        }
        if (s.directSow && overlapsMonth(s.directSow.start, s.directSow.end, month.num)) {
          directSow.push(s.crop.name);
        }
      }

      return {
        ...month,
        startIndoors,
        transplant,
        directSow,
      };
    });
  }, [schedules]);

  const handleZonePick = (zone: UsdaZone) => {
    planner.update({noaa: undefined, zone, zip: "", lastFrostIso: getZoneDatesForYear(zone).lastSpringFrostIso, isCustom: false, isExample: false});
    setZipMsg(null);
    trackEvent("tool_complete", {
      tool_name: "usda_planting_calendar",
      zone,
      success: true,
    });
  };

  const handleZipLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeZipInput(zipInput);
    trackEvent("tool_start", { tool_name: "usda_planting_calendar" });
    try {
      const res = await lookupZipFrostData(cleaned, PLANNING_YEAR);
      planner.applyLookup(res);
      setZipMsg(`ZIP ${res.zip} is USDA Zone ${res.zone}`);
      trackEvent("tool_complete", {
        tool_name: "usda_planting_calendar",
        zone: res.zone,
        success: true,
      });
    } catch (err) {
      setZipMsg("Enter a valid 5-digit US ZIP code or select a zone button below.");
      trackEvent("tool_error", {
        tool_name: "usda_planting_calendar",
        success: false,
        error_code: err instanceof Error ? err.message : "LOOKUP_FAILED",
      });
    }
  };

  const handleDownloadZoneIcs = () => {
    const ics = generateIcsCalendar(schedules, {
      ...planner.exportContext,
    });
    downloadTextFile(
      ics,
      `frostbyzip-zone-${selectedZone}-2027.ics`,
      "text/calendar;charset=utf-8"
    );
    trackEvent("result_download", {
      tool_name: "usda_planting_calendar",
      format: "ics",
      zone: selectedZone,
      success: true,
    });
  };

  return (
    <div data-clarity-mask="true" className="space-y-6">
      <p className="text-sm text-[#526057]">{planner.source}. Showing My Garden crops. ZIP lookups use matched NOAA station normals when available; selecting a zone uses a rough editorial fallback. {planner.plan.lastFrostIso ? "" : "Set a local planting date on the home or seed calculator page to generate a custom plan."}</p>
      {/* Zone Selector Card */}
      <section className="no-print rounded-2xl border border-[#dfd7c7] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#526057]">
              Select USDA 2023 Hardiness Zone (3a – 10b)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5 lg:flex-nowrap" role="group" aria-label="USDA Hardiness Zones">
              {MAIN_CALENDAR_ZONES.map((zone) => {
                const active = selectedZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => handleZonePick(zone)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "border-[#1e4d3b] bg-[#1e4d3b] text-white"
                        : "border-[#d8d0bf] bg-[#faf7f0] text-[#2d3831] hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleZipLookup} className="w-full shrink-0 lg:w-64">
            <label
              htmlFor="calendar-zip-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#526057]"
            >
              Not sure of your zone?
            </label>
            <div className="mt-2 flex gap-2">
              <input data-clarity-mask="true"
                id="calendar-zip-input"
                type="text"
                inputMode="numeric"
                maxLength={32}
                value={zipInput}
                onChange={(e) => setZipInput(normalizeZipInput(e.target.value))}
                placeholder="Enter ZIP"
                className="w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3 py-2 text-sm text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#1e4d3b] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163b2d]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Find
              </button>
            </div>
            {zipMsg && <p className="mt-1.5 text-xs text-[#1e4d3b]">{zipMsg}</p>}
          </form>
        </div>

        {/* Zone Summary Banner */}
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#cfe0d5] bg-[#edf5f0] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#143528]">
              USDA Zone {selectedZone} ({ZONE_FROST_PROFILES[selectedZone].minTempF})
            </h2>
            <p className="mt-0.5 text-xs text-[#3b594b]">
              Est. Last Spring Frost:{" "}
              <strong>
                {zoneDates.profile.frostFree && !planner.plan.isCustom
                  ? "No reliable frost date"
                  : formatLongDate(zoneDates.lastSpringFrostIso)}
              </strong>{" "}
              · First Fall Frost:{" "}
              <strong>
                {zoneDates.profile.frostFree || planner.plan.isCustom
                  ? "Not available"
                  : formatLongDate(zoneDates.firstFallFrostIso)}
              </strong>{" "}
              · Example cities: {zoneDates.profile.exampleCities}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadZoneIcs}
            disabled={!zoneDates.lastSpringFrostIso || schedules.length === 0}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1e4d3b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163b2d]"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Download Zone {selectedZone} .ics
          </button>
        </div>
      </section>

      {schedules.some(s => s.startIndoors && s.startIndoors.start < `${PLANNING_YEAR}-01-01`) && (
        <p className="rounded-xl border border-[#dfd7c7] bg-white p-4 text-sm">
          Earlier-year seed starts: {schedules.filter(s => s.startIndoors && s.startIndoors.start < `${PLANNING_YEAR}-01-01`).map(s => `${s.crop.name}: ${s.startIndoors!.start} to ${s.startIndoors!.end}`).join("; ")}. The monthly grid below shows {PLANNING_YEAR} only.
        </p>
      )}
      {/* Month-by-Month Matrix */}
      <section aria-label={`Zone ${selectedZone} monthly planting calendar`} className="grid gap-4 md:grid-cols-2">
        {monthlyMatrix.map((m) => {
          const isEmpty =
            m.startIndoors.length === 0 &&
            m.transplant.length === 0 &&
            m.directSow.length === 0;
          return (
            <div
              key={m.num}
              className="print-card rounded-2xl border border-[#dfd7c7] bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-[#efe9dc] pb-2.5">
                <h3 className="font-display text-lg font-bold text-[#1a241e]">
                  {m.name} {PLANNING_YEAR}
                </h3>
                <span className="rounded-full bg-[#f4efe4] px-2.5 py-0.5 text-[11px] font-semibold text-[#526057]">
                  Zone {selectedZone}
                </span>
              </div>

              {isEmpty ? (
                <p className="mt-3 text-xs leading-relaxed text-[#647068]">
                  {m.num <= 3
                    ? "Planning & seed-ordering window. Check grow lights, clean seed trays, and inspect soil mixes."
                    : "Harvest, succession sow quick fall greens (lettuce, spinach, radishes), and prep beds with compost."}
                </p>
              ) : (
                <div className="mt-3 space-y-3 text-xs">
                  {m.startIndoors.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#1d4ed8]">Start Seeds Indoors</p>
                      <p className="mt-0.5 leading-relaxed text-[#37443c]">
                        {m.startIndoors.join(", ")}
                      </p>
                    </div>
                  )}
                  {m.transplant.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#166534]">Transplant Outdoors</p>
                      <p className="mt-0.5 leading-relaxed text-[#37443c]">
                        {m.transplant.join(", ")}
                      </p>
                    </div>
                  )}
                  {m.directSow.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#b85627]">Direct Sow Outdoors</p>
                      <p className="mt-0.5 leading-relaxed text-[#37443c]">
                        {m.directSow.join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Quick Zone Reference Table */}
      <section className="rounded-2xl border border-[#dfd7c7] bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl font-bold text-[#1a241e]">
          USDA Zones 3a–10b Frost Date Quick Reference Table
        </h2>
        <p className="mt-1 text-sm text-[#4b5850]">
          Click any zone row to switch the interactive monthly planting matrix above, or{" "}
          <Link href="/" className="font-semibold text-[#1e4d3b] underline">
            look up your exact 5-digit ZIP code
          </Link>
          .
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e5dfd2] bg-[#f6f1e6] text-xs font-semibold uppercase tracking-wider text-[#4b5850]">
                <th className="px-3 py-2.5">USDA Zone</th>
                <th className="px-3 py-2.5">Winter Min Temp</th>
                <th className="px-3 py-2.5">Rough Spring Estimate</th>
                <th className="px-3 py-2.5">Rough Fall Estimate</th>
                <th className="px-3 py-2.5">Season Length</th>
                <th className="px-3 py-2.5">Example US Cities</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe9dc]">
              {MAIN_CALENDAR_ZONES.map((zone) => {
                const info = getZoneDatesForYear(zone, PLANNING_YEAR);
                return (
                  <tr
                    key={zone}
                    onClick={() => handleZonePick(zone)}
                    className={`cursor-pointer transition hover:bg-[#edf5f0] ${
                      selectedZone === zone ? "bg-[#edf5f0] font-semibold" : ""
                    }`}
                  >
                    <td className="px-3 py-2.5 font-bold text-[#1e4d3b]">Zone {zone}</td>
                    <td className="px-3 py-2.5 text-xs text-[#4b5850]">{info.profile.minTempF}</td>
                    <td className="px-3 py-2.5 text-xs text-[#1a241e]">
                      {info.profile.frostFree
                        ? "No reliable frost dates"
                        : formatLongDate(info.lastSpringFrostIso, false)}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#1a241e]">
                      {info.profile.frostFree
                        ? "Not available"
                        : formatLongDate(info.firstFallFrostIso, false)}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#4b5850]">
                      {info.profile.frostFree ? "Not available" : `${info.growingSeasonDays} days`}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#5a665e]">{info.profile.exampleCities}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
