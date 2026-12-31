"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Check, Copy, FileSpreadsheet, Printer, Search } from "lucide-react";
import {
  CROPS,
  calculateAllCropSchedules,
  type CropCategory,
} from "@/lib/crops";
import {
  addDays,
  formatDateRange,
  formatLongDate,
  lookupZipFrostData,
  normalizeZipInput,
} from "@/lib/frost-data";
import {
  downloadTextFile,
  generateCsvSchedule,
  generateIcsCalendar,
  generatePlainTextSchedule,
} from "@/lib/exporters";
import { trackEvent } from "@/lib/analytics";
import { PLANNING_YEAR } from "@/lib/site";

import { usePlanner } from "@/lib/planner-state";

export function SeedCalculatorTool() {
  const planner = usePlanner();
  const { lastFrostIso } = planner.plan;
  const setLastFrostIso = planner.setDate;

  const [zipHelper, setZipHelper] = useState("");
  useEffect(() => setZipHelper(planner.plan.zip), [planner.plan.zip]);
  const [zipNote, setZipNote] = useState<string | null>(null);
  const [category, setCategory] = useState<"all" | CropCategory>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"indoors" | "outdoor" | "name">("indoors");
  const [copied, setCopied] = useState(false);

  const schedules = useMemo(() => {
    const all = calculateAllCropSchedules(lastFrostIso);
    const filtered = all.filter((item) => {
      if (!planner.plan.selectedIds.includes(item.crop.id)) return false;
      if (category !== "all" && item.crop.category !== category) return false;
      if (
        searchTerm.trim() &&
        !item.crop.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.crop.name.localeCompare(b.crop.name);
      if (sortBy === "outdoor") {
        const aOut = a.transplant?.start ?? a.directSow?.start ?? "9999-12-31";
        const bOut = b.transplant?.start ?? b.directSow?.start ?? "9999-12-31";
        return aOut.localeCompare(bOut);
      }
      const aIn = a.startIndoors?.start ?? a.directSow?.start ?? "9999-12-31";
      const bIn = b.startIndoors?.start ?? b.directSow?.start ?? "9999-12-31";
      return aIn.localeCompare(bIn);
    });
  }, [lastFrostIso, category, searchTerm, sortBy, planner.plan.selectedIds]);

  const handleZipFill = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeZipInput(zipHelper);
    const t0 = performance.now();
    trackEvent("tool_start", { tool_name: "seed_starting_calculator" });

    try {
      const res = await lookupZipFrostData(cleaned, PLANNING_YEAR);
      planner.applyLookup(res);
      setZipNote(`Filled from ZIP ${res.zip} (USDA Zone ${res.zone})`);
      trackEvent("tool_complete", {
        tool_name: "seed_starting_calculator",
        success: true,
        zone: res.zone,
        latency_ms: Math.round(performance.now() - t0),
      });
    } catch (err) {
      setZipNote("ZIP not found — enter your custom frost date directly on the left.");
      trackEvent("tool_error", {
        tool_name: "seed_starting_calculator",
        success: false,
        error_code: err instanceof Error ? err.message : "LOOKUP_FAILED",
      });
    }
  };

  const handleExportIcs = () => {
    const ics = generateIcsCalendar(schedules, { ...planner.exportContext });
    downloadTextFile(ics, `seed-starting-schedule-${lastFrostIso}.ics`, "text/calendar;charset=utf-8");
    trackEvent("result_download", {
      tool_name: "seed_starting_calculator",
      format: "ics",
      success: true,
    });
  };

  const handleExportCsv = () => {
    const csv = generateCsvSchedule(schedules, { ...planner.exportContext });
    downloadTextFile(csv, `seed-starting-schedule-${lastFrostIso}.csv`, "text/csv;charset=utf-8");
    trackEvent("result_download", {
      tool_name: "seed_starting_calculator",
      format: "csv",
      success: true,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatePlainTextSchedule(schedules, { ...planner.exportContext }));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
      trackEvent("result_copy", { tool_name: "seed_starting_calculator", success: true });
    } catch {
      trackEvent("tool_error", {
        tool_name: "seed_starting_calculator",
        success: false,
        error_code: "CLIPBOARD_UNAVAILABLE",
      });
    }
  };

  return (
    <div data-clarity-mask="true" className="space-y-6">
      <p className="text-sm text-[#526057]">{planner.source}. Showing crops selected in My Garden on the home page. Climate normals are not a weather forecast. {lastFrostIso ? "" : "Set a local planting date to generate a custom schedule."}</p>
      {/* Controls */}
      <section className="no-print rounded-2xl border border-[#dfd7c7] bg-white p-5 shadow-xs sm:p-6">
        <div className="grid gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <label
              htmlFor="seed-calc-frost-date"
              className="block text-xs font-semibold uppercase tracking-wider text-[#526057]"
            >
              Your 2027 Last Spring Frost Date
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input data-clarity-mask="true"
                id="seed-calc-frost-date"
                type="date"
                value={lastFrostIso}


                onChange={(e) => {
                  if (e.target.value) {
                    setLastFrostIso(e.target.value);
                    setZipNote(null);
                    trackEvent("tool_complete", {
                      tool_name: "seed_starting_calculator",
                      success: true,
                    });
                  }
                }}
                className="rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setLastFrostIso((prev) => addDays(prev, -7))}
                className="cursor-pointer rounded-xl border border-[#d6cdbc] bg-[#faf7f0] px-3 py-2.5 text-xs font-semibold text-[#2d3831] hover:border-[#1e4d3b]"
              >
                −7 days
              </button>
              <button
                type="button"
                onClick={() => setLastFrostIso((prev) => addDays(prev, 7))}
                className="cursor-pointer rounded-xl border border-[#d6cdbc] bg-[#faf7f0] px-3 py-2.5 text-xs font-semibold text-[#2d3831] hover:border-[#1e4d3b]"
              >
                +7 days
              </button>
            </div>
            <p className="mt-2 text-xs text-[#5a665e]">
              {planner.source}: <strong className="text-[#1a241e]">{formatLongDate(lastFrostIso)}</strong>
              {zipNote ? ` · ${zipNote}` : ""}
            </p>
          </div>

          <form onSubmit={handleZipFill} className="md:col-span-6">
            <label
              htmlFor="seed-calc-zip"
              className="block text-xs font-semibold uppercase tracking-wider text-[#526057]"
            >
              Or Auto-Fill From US ZIP Code
            </label>
            <div className="mt-2 flex gap-2">
              <input data-clarity-mask="true"
                id="seed-calc-zip"
                type="text"
                inputMode="numeric"
                maxLength={32}
                value={zipHelper}
                onChange={(e) => setZipHelper(normalizeZipInput(e.target.value))}
                placeholder="Enter 5-digit ZIP (e.g. 60601)"
                className="flex-1 rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-medium text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1e4d3b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163b2d]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Fill Date
              </button>
            </div>
          </form>
        </div>

        {/* Search, Filter, Sort, Export */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#ece5d8] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <input data-clarity-mask="true"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter crop name..."
              aria-label="Filter crops by name"
              className="rounded-lg border border-[#d6cdbc] bg-[#faf8f3] px-3 py-1.5 text-xs text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as "all" | CropCategory)}
              aria-label="Filter crop category"
              className="rounded-lg border border-[#d6cdbc] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2d3831]"
            >
              <option value="all">All Categories ({CROPS.length})</option>
              <option value="warm-season">Warm-Season</option>
              <option value="cool-season">Cool-Season</option>
              <option value="herbs-flowers">Herbs &amp; Flowers</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "indoors" | "outdoor" | "name")}
              aria-label="Sort schedule"
              className="rounded-lg border border-[#d6cdbc] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2d3831]"
            >
              <option value="indoors">Sort: Earliest Seed Start</option>
              <option value="outdoor">Sort: Earliest Outdoor Planting</option>
              <option value="name">Sort: Crop A–Z</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportIcs}
              disabled={!lastFrostIso || schedules.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1e4d3b] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163b2d]"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              .ics Calendar
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!lastFrostIso || schedules.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#cfc6b4] bg-white px-3 py-2 text-xs font-semibold text-[#1a241e] hover:bg-[#ebf3ee]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!lastFrostIso || schedules.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#cfc6b4] bg-white px-3 py-2 text-xs font-semibold text-[#1a241e] hover:bg-[#ebf3ee]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#1e4d3b]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={() => {
                trackEvent("result_download", {
                  tool_name: "seed_starting_calculator",
                  format: "pdf",
                  success: true,
                });
                window.print();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#cfc6b4] bg-[#faf7f0] px-3 py-2 text-xs font-semibold text-[#1a241e] hover:bg-[#ebf3ee]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print
            </button>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="print-card overflow-hidden rounded-2xl border border-[#dfd7c7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e5dfd2] bg-[#f6f1e6] text-xs font-semibold uppercase tracking-wider text-[#4b5850]">
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Start Indoors</th>
                <th className="px-4 py-3">Harden Off</th>
                <th className="px-4 py-3">Transplant Outdoors</th>
                <th className="px-4 py-3">Direct Sow</th>
                <th className="px-4 py-3">Soil Temp &amp; Depth</th>
                <th className="px-4 py-3">Est. Harvest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe9dc]">
              {schedules.map((s) => (
                <tr key={s.crop.id} className="hover:bg-[#faf8f3]">
                  <td className="px-4 py-3">
                    {s.crop.guideSlug ? (
                      <Link
                        href={`/crops/${s.crop.guideSlug}`}
                        className="font-semibold text-[#1e4d3b] hover:underline"
                      >
                        {s.crop.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[#1a241e]">{s.crop.name}</span>
                    )}
                    <div className="text-xs text-[#647068]">
                      {s.crop.frostTolerance} · {s.crop.daysToMaturity} days
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#1d4ed8]">
                    {s.startIndoors ? (
                      <>
                        {formatDateRange(s.startIndoors.start, s.startIndoors.end)}
                        <div className="text-[11px] text-[#647068]">
                          {s.crop.startIndoorsWeeksBefore?.[1]}–{s.crop.startIndoorsWeeksBefore?.[0]} wks pre-frost
                        </div>
                      </>
                    ) : (
                      <span className="text-[#7b857e]">Direct sow only</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#b45309]">
                    {s.hardenOff
                      ? formatDateRange(s.hardenOff.start, s.hardenOff.end)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#166534]">
                    {s.transplant
                      ? formatDateRange(s.transplant.start, s.transplant.end)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#b85627]">
                    {s.directSow
                      ? formatDateRange(s.directSow.start, s.directSow.end)
                      : "Start indoors"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4b5850]">
                    <div>{s.crop.soilTempOptF} (min {s.crop.soilTempMinF}°F)</div>
                    <div className="text-[11px] text-[#6b756e]">
                      Depth: {s.crop.seedDepthIn} · Space: {s.crop.spacingIn}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#1a241e]">
                    {formatLongDate(s.estFirstHarvest, false)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
