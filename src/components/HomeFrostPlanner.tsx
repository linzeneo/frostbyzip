"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Info,
  MapPin,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  ThermometerSnowflake,
} from "lucide-react";
import {
  EXAMPLE_ZIPS,
  ZONE_FROST_PROFILES,
  addDays,
  diffDays,
  formatDateRange,
  formatLongDate,
  formatShortDate,
  getZoneDatesForYear,
  lookupZipFrostData,
  normalizeZipInput,
  type UsdaZone,
} from "@/lib/frost-data";
import {
  CROPS,
  calculateAllCropSchedules,
  type ComputedCropSchedule,
  type CropCategory,
} from "@/lib/crops";
import {
  downloadTextFile,
  generateCsvSchedule,
  generateIcsCalendar,
  generatePlainTextSchedule,
} from "@/lib/exporters";
import { trackEvent } from "@/lib/analytics";
import { PLANNING_YEAR } from "@/lib/site";
import { usePlanner } from "@/lib/planner-state";
import { AdSlot } from "./AdSlot";

const TIMELINE_START = `${PLANNING_YEAR}-01-01`;
const TIMELINE_END = `${PLANNING_YEAR}-12-31`;
const TIMELINE_TOTAL_DAYS = diffDays(TIMELINE_START, TIMELINE_END) + 1;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pctPosition(iso: string): number {
  const offset = diffDays(TIMELINE_START, iso);
  const clamped = Math.max(0, Math.min(TIMELINE_TOTAL_DAYS, offset));
  return (clamped / TIMELINE_TOTAL_DAYS) * 100;
}

function windowBarStyle(startIso: string, endIso: string): { left: string; width: string } | null {
  const startDays = diffDays(TIMELINE_START, startIso);
  const endDays = diffDays(TIMELINE_START, endIso);
  if (endDays < 0 || startDays > TIMELINE_TOTAL_DAYS) return null;
  const clampedStart = Math.max(0, startDays);
  const clampedEnd = Math.min(TIMELINE_TOTAL_DAYS, Math.max(clampedStart + 3, endDays));
  const left = (clampedStart / TIMELINE_TOTAL_DAYS) * 100;
  const width = Math.max(1.8, ((clampedEnd - clampedStart) / TIMELINE_TOTAL_DAYS) * 100);
  return { left: `${left.toFixed(2)}%`, width: `${width.toFixed(2)}%` };
}

const DEFAULT_ZIP = "10001";
const DEFAULT_ZONE: UsdaZone = "7b";
const DEFAULT_DATES = getZoneDatesForYear(DEFAULT_ZONE, PLANNING_YEAR);

export function HomeFrostPlanner() {
  const [zipInput, setZipInput] = useState(DEFAULT_ZIP);
  const planner = usePlanner();
  const { plan, dates, applyLookup, setDate: setLastFrostIso } = planner;
  const { zip: activeZip, zone: activeZone, lastFrostIso, isCustom: isCustomDate, selectedIds } = plan;
  const baseLastFrostIso = dates.lastSpringFrostIso;
  const firstFallFrostIso = dates.firstFallFrostIso;
  useEffect(() => setZipInput(activeZip), [activeZip]);
  const setSelectedIds = (value: string[] | ((prev: string[]) => string[])) => planner.update({selectedIds: typeof value === "function" ? value(selectedIds) : value});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [category, setCategory] = useState<"all" | CropCategory>("all");
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const profile = dates.profile;
  const growingSeasonDays = profile.frostFree || isCustomDate
    ? 0
    : Math.max(0, diffDays(lastFrostIso, firstFallFrostIso));

  const allSchedules = useMemo(
    () => calculateAllCropSchedules(lastFrostIso),
    [lastFrostIso]
  );

  const visibleSchedules = useMemo(() => {
    return allSchedules.filter((item) => {
      if (category !== "all" && item.crop.category !== category) return false;
      if (showSelectedOnly && !selectedIds.includes(item.crop.id)) return false;
      return true;
    });
  }, [allSchedules, category, showSelectedOnly, selectedIds]);

  const selectedSchedules = useMemo(
    () => allSchedules.filter((item) => selectedIds.includes(item.crop.id)),
    [allSchedules, selectedIds]
  );

  const handleLookup = async (raw: string, source: "form" | "chip" = "form") => {
    const cleaned = normalizeZipInput(raw);
    setZipInput(cleaned);
    setErrorMsg(null);
    const t0 = performance.now();

    trackEvent("tool_start", {
      tool_name: "frost_zip_lookup",
      label: source,
      zip_prefix: cleaned.slice(0, 3),
    });

    if (!/^\d{5}$/.test(cleaned)) {
      setErrorMsg("Please enter a valid 5-digit US ZIP code (for example, 10001 or 60601).");
      trackEvent("tool_error", {
        tool_name: "frost_zip_lookup",
        success: false,
        error_code: "INVALID_ZIP",
        latency_ms: Math.round(performance.now() - t0),
      });
      return;
    }

    setLoading(true);
    try {
      const result = await lookupZipFrostData(cleaned, PLANNING_YEAR);
      applyLookup(result);

      trackEvent("tool_complete", {
        tool_name: "frost_zip_lookup",
        success: true,
        zone: result.zone,
        zip_prefix: result.zip.slice(0, 3),
        latency_ms: Math.round(performance.now() - t0),
      });
    } catch (err) {
      const code = err instanceof Error ? err.message : "LOOKUP_FAILED";
      setErrorMsg(
        code === "ZIP_NOT_FOUND"
          ? `ZIP code ${cleaned} was not found in the USDA 2023 dataset. Try a nearby residential ZIP or set your frost date manually below.`
          : "Could not load ZIP data right now. You can still set your Last Spring Frost Date manually below."
      );
      trackEvent("tool_error", {
        tool_name: "frost_zip_lookup",
        success: false,
        error_code: code,
        latency_ms: Math.round(performance.now() - t0),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualDateChange = (nextIso: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextIso)) return;
    setLastFrostIso(nextIso);

    trackEvent("tool_complete", {
      tool_name: "frost_manual_override",
      success: true,
      zone: activeZone,
    });
  };

  const handleShiftDays = (delta: number) => {
    if (!lastFrostIso) return;
    const next = addDays(lastFrostIso, delta);
    handleManualDateChange(next);
  };

  const toggleCrop = (cropId: string) => {
    setSelectedIds((prev) =>
      prev.includes(cropId) ? prev.filter((id) => id !== cropId) : [...prev, cropId]
    );
  };

  const exportList: ComputedCropSchedule[] =
    selectedSchedules;

  const handleDownloadIcs = () => {
    const ics = generateIcsCalendar(exportList, {
      ...planner.exportContext,
    });
    downloadTextFile(
      ics,
      `frostbyzip-2027-${activeZip || "custom"}.ics`,
      "text/calendar;charset=utf-8"
    );
    trackEvent("result_download", {
      tool_name: "frost_zip_lookup",
      format: "ics",
      success: true,
      zone: activeZone,
      label: `${exportList.length}_crops`,
    });
  };

  const handleDownloadCsv = () => {
    const csv = generateCsvSchedule(exportList, {
      ...planner.exportContext,
    });
    downloadTextFile(
      csv,
      `frostbyzip-2027-${activeZip || "custom"}.csv`,
      "text/csv;charset=utf-8"
    );
    trackEvent("result_download", {
      tool_name: "frost_zip_lookup",
      format: "csv",
      success: true,
      zone: activeZone,
      label: `${exportList.length}_crops`,
    });
  };

  const handlePrintPdf = () => {
    trackEvent("result_download", {
      tool_name: "frost_zip_lookup",
      format: "pdf",
      success: true,
      zone: activeZone,
      label: `${exportList.length}_crops`,
    });
    window.print();
  };

  const handleCopySchedule = async () => {
    const text = generatePlainTextSchedule(exportList, {
      ...planner.exportContext,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2400);
      trackEvent("result_copy", {
        tool_name: "frost_zip_lookup",
        success: true,
        zone: activeZone,
        label: `${exportList.length}_crops`,
      });
    } catch {
      trackEvent("tool_error", {
        tool_name: "frost_zip_lookup",
        success: false,
        error_code: "CLIPBOARD_UNAVAILABLE",
      });
    }
  };

  const frostMarkerLeft = `${(lastFrostIso ? pctPosition(lastFrostIso) : 0).toFixed(2)}%`;

  return (
    <div data-clarity-mask="true" className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6 sm:pt-10">
      {/* Hero Header */}
      <div className="max-w-3xl">
        <div className="no-print mb-3 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#cfe0d5] bg-[#ebf3ee] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#1e4d3b] sm:gap-2 sm:px-3 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>NOAA 1991–2020 freeze normals · 40,283 ZIP-to-zone records</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1a241e] sm:text-5xl sm:leading-[1.1]">
          Last Frost Date by ZIP Code &amp; 2027 Seed Starting Schedule
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b5850] sm:text-lg">
          Look up a US ZIP for nearby NOAA 32°F freeze probabilities and a 24-crop planting plan. Station, distance and any fallback are shown with your results.
        </p>
      </div>

      {/* Interactive Lookup + Manual Override Panel */}
      <section
        aria-label="ZIP code and frost date controls"
        className="no-print mt-6 rounded-2xl border border-[#dfd7c7] bg-white p-4 shadow-[0_6px_28px_rgba(26,36,30,0.05)] sm:p-6"
      >
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
          {/* ZIP Lookup Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLookup(zipInput, "form");
            }}
            className="lg:col-span-7"
          >
            <label
              htmlFor="zip-code-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#526057]"
            >
              1. Enter 5-Digit US ZIP Code
            </label>
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <MapPin
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5a665e]"
                  aria-hidden="true"
                />
                <input data-clarity-mask="true"
                  id="zip-code-input"
                  name="zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={32}
                  value={zipInput}
                  onChange={(e) => setZipInput(normalizeZipInput(e.target.value))}
                  placeholder="e.g. 10001"
                  className="w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] py-3 pr-3 pl-10 text-base font-semibold tracking-wider text-[#1a241e] outline-none transition focus:border-[#1e4d3b] focus:bg-white focus:ring-2 focus:ring-[#1e4d3b]/15"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1e4d3b] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163b2d] disabled:opacity-60"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? "Checking…" : "Look Up"}</span>
              </button>
            </div>
            <p className="mt-3 text-sm font-semibold text-[#1e4d3b]" aria-live="polite">
              {plan.isExample ? "Example · " : isCustomDate ? "Custom · " : plan.noaa?.station ? "NOAA · " : "Fallback · "}
              {lastFrostIso ? formatLongDate(lastFrostIso) : "No reliable frost date"}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 lg:flex-wrap">
              <span className="shrink-0 text-xs text-[#647068]">Examples:</span>
              {EXAMPLE_ZIPS.map((ex) => {
                const isActive = activeZip === ex.zip && !isCustomDate;
                return (
                  <button
                    key={ex.zip}
                    type="button"
                    onClick={() => void handleLookup(ex.zip, "chip")}
                    className={`cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium transition sm:text-xs ${
                      isActive
                        ? "border-[#1e4d3b] bg-[#1e4d3b] text-white"
                        : "border-[#dcd3c2] bg-[#faf7f0] text-[#324037] hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
                    }`}
                  >
                    {ex.label}
                  </button>
                );
              })}
            </div>
          </form>

          {/* Manual Frost Date Override */}
          <details className="border-t border-[#ece5d8] pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <summary className="cursor-pointer text-sm font-semibold text-[#1e4d3b]">Advanced: local date &amp; microclimate</summary>
            <div className="flex items-center justify-between">
              <label
                htmlFor="manual-frost-date"
                className="block text-xs font-semibold uppercase tracking-wider text-[#526057]"
              >
                2. Adjust Last Spring Frost Date (Microclimate Override)
              </label>
              {isCustomDate && (
                <button
                  type="button"
                  onClick={() => {
                    planner.update({lastFrostIso: baseLastFrostIso, isCustom: false});
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#b85627] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset to ZIP default
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input data-clarity-mask="true"
                id="manual-frost-date"
                type="date"
                value={lastFrostIso}


                onChange={(e) => handleManualDateChange(e.target.value)}
                className="rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] outline-none transition focus:border-[#1e4d3b] focus:bg-white focus:ring-2 focus:ring-[#1e4d3b]/15"
              />
              <button
                type="button"
                onClick={() => handleShiftDays(-7)}
                className="cursor-pointer rounded-xl border border-[#d6cdbc] bg-[#faf7f0] px-3 py-2.5 text-xs font-semibold text-[#2d3831] transition hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
              >
                −7 days
              </button>
              <button
                type="button"
                onClick={() => handleShiftDays(7)}
                className="cursor-pointer rounded-xl border border-[#d6cdbc] bg-[#faf7f0] px-3 py-2.5 text-xs font-semibold text-[#2d3831] transition hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
              >
                +7 days
              </button>
            </div>
            <p className="mt-2 text-xs text-[#647068]">
              Cold valley, high elevation, or urban heat island? Shift ±7 days to match your backyard—or set any date for international gardens.
            </p>
          </details>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#f0c7b4] bg-[#fdf3ee] px-4 py-3 text-sm font-medium text-[#9a3f15]"
          >
            {errorMsg}
          </div>
        )}
      </section>

      <p role="status" className="mt-4 rounded-xl bg-[#f4efe4] p-3 text-sm text-[#435048]">{planner.source}{activeZip ? ` · ZIP ${activeZip}` : ""}. Climate normals are not a forecast. Terrain, coastlines and urban heat can change local conditions. <a className="underline" href="/about/">Method &amp; sources</a></p>
      {plan.noaa?.station?.status === "dates" && (
        <section aria-label="NOAA freeze probabilities" className="mt-3 rounded-xl border border-[#c9ddd0] bg-white p-4 text-sm">
          <p className="font-semibold">1991–2020 station probabilities · air temperature ≤32°F</p>
          <p className="mt-1">The main dates use 50% probability, not a safe planting guarantee. Spring: probability of a freeze later than the date. Fall: probability of a freeze earlier than the date.</p>
          <div className="mt-3 overflow-x-auto"><table className="w-full text-left"><thead><tr><th>Freeze risk</th><th>Spring (later)</th><th>Fall (earlier)</th></tr></thead><tbody>{[10,50,90].map((p,i) => <tr key={p}><th>{p}%</th><td>{plan.noaa?.station?.spring[i]?.replace("-", "/")}</td><td>{plan.noaa?.station?.fall[i]?.replace("-", "/")}</td></tr>)}</tbody></table></div>
          <p className="mt-2">Source quality (spring / fall): {plan.noaa.station.quality[1]?.join(" / ")} · {plan.noaa.station.quality[4]?.join(" / ")}. S = standard, R = representative, P = provisional, E = estimated; final number = years used. No ZIP elevation correction.</p>
          <a className="underline" href={`https://noaa-normals-pds.s3.amazonaws.com/normals-annualseasonal/1991-2020/access/${plan.noaa.station.id}.csv`}>Official station CSV</a>
        </section>
      )}
      {/* Instant Summary Cards */}
      <section aria-label="2027 frost summary" className="mt-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="print-card rounded-2xl border border-[#c9ddd0] bg-[#edf5f0] p-5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#1e4d3b]">
              <span>{PLANNING_YEAR} Est. Last Spring Frost</span>
              <ThermometerSnowflake className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-[#143528]">
              {profile.frostFree && !isCustomDate
                ? plan.noaa?.status === "no-freeze-normal" ? "No freeze in normals" : plan.noaa?.status === "year-round-risk" ? "Year-round freeze risk" : "No reliable frost date"
                : formatLongDate(lastFrostIso)}
            </p>
            <p className="mt-1 text-xs text-[#3b594b]">
              {isCustomDate
                ? `Custom override (ZIP ${activeZip} default: ${formatShortDate(baseLastFrostIso)})`
                : profile.frostFree
                  ? "Choose a local planning date in Advanced settings"
                  : plan.noaa?.station ? "NOAA 50% probability of a later ≤32°F freeze" : `Zone-level rough estimate fallback · ZIP ${activeZip}`}
            </p>
          </div>

          <div className="print-card rounded-2xl border border-[#dfd7c7] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5a665e]">
              First Fall Frost
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#1a241e]">
              {profile.frostFree || isCustomDate ? "Not available" : formatLongDate(firstFallFrostIso)}
            </p>
            <p className="mt-1 text-xs text-[#5a665e]">
              {profile.frostFree
                ? "No seasonal date supplied; check source status above"
                : plan.noaa?.station ? "NOAA 50% probability of an earlier ≤32°F freeze" : "Zone-level rough estimate fallback"}
            </p>
          </div>

          <div className="print-card rounded-2xl border border-[#dfd7c7] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5a665e]">
              Frost-Free Growing Season
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#1a241e]">
              {profile.frostFree || isCustomDate ? "Not available" : `~${growingSeasonDays} days`}
            </p>
            <p className="mt-1 text-xs text-[#5a665e]">
              Difference between displayed dates; not NOAA’s independent season-length percentile. Custom dates do not establish season length.
            </p>
          </div>

          <div className="print-card rounded-2xl border border-[#dfd7c7] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5a665e]">
              USDA 2023 Hardiness Zone
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#1e4d3b]">
              Zone {activeZone}
            </p>
            <p className="mt-1 text-xs text-[#5a665e]">
              Avg extreme winter low: {profile.minTempF}
            </p>
          </div>
        </div>

        {profile.frostFree && profile.frostFreeNote && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#e6d5a7] bg-[#fdf8e8] px-4 py-3 text-sm text-[#5f4712]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#a16207]" aria-hidden="true" />
            <p>{profile.frostFreeNote}</p>
          </div>
        )}
      </section>

      {/* Post-Summary Ad Slot (renders null unless AdSense client ID is set) */}
      <AdSlot slot="home-post-summary" format="horizontal" />

      {/* Interactive 24-Crop 2027 Seed Starting Timeline */}
      <section aria-label="2027 Seed Starting Timeline" className="mt-8">
        <div className="rounded-2xl border border-[#dfd7c7] bg-white p-4 shadow-[0_6px_28px_rgba(26,36,30,0.04)] sm:p-6">
          {/* Header + Export Actions */}
          <div className="flex flex-col gap-4 border-b border-[#ece5d8] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1a241e]">
                {PLANNING_YEAR} Seed Starting Timeline ({CROPS.length} Crops)
              </h2>
              <p className="mt-1 text-sm text-[#526057]">
                Check the crops in <strong>My {PLANNING_YEAR} Garden</strong> ({selectedIds.length} selected) and export your personalized reminders.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-wrap">
              <button
                type="button"
                onClick={handleDownloadIcs}
                disabled={!lastFrostIso || exportList.length === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1e4d3b] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#163b2d]"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Download .ics Calendar
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                disabled={!lastFrostIso || exportList.length === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#cfc6b4] bg-[#faf7f0] px-3 py-2 text-xs font-semibold text-[#1a241e] transition hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
              >
                <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={!lastFrostIso || exportList.length === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#cfc6b4] bg-white px-3 py-2 text-xs font-semibold text-[#1a241e] transition hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Download CSV
              </button>
              <button
                type="button"
                onClick={() => void handleCopySchedule()}
                disabled={!lastFrostIso || exportList.length === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#cfc6b4] bg-white px-3 py-2 text-xs font-semibold text-[#1a241e] transition hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
              >
                {copiedNotice ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#1e4d3b]" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Copy Schedule
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Filters + Selection Toolbar */}
          <div className="no-print mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Crop categories">
              {[
                { key: "all", label: `All (${CROPS.length})` },
                { key: "warm-season", label: "Warm-Season" },
                { key: "cool-season", label: "Cool-Season" },
                { key: "herbs-flowers", label: "Herbs & Flowers" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={category === tab.key}
                  onClick={() => setCategory(tab.key as "all" | CropCategory)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    category === tab.key
                      ? "bg-[#1e4d3b] text-white"
                      : "bg-[#f4efe4] text-[#3a473f] hover:bg-[#e8e0cf]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#324037]">
                <input data-clarity-mask="true"
                  type="checkbox"
                  checked={showSelectedOnly}
                  onChange={(e) => setShowSelectedOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-[#b9b09f] accent-[#1e4d3b]"
                />
                My {PLANNING_YEAR} Garden only ({selectedIds.length})
              </label>
              <span className="text-[#d2c9b7]">|</span>
              <button
                type="button"
                onClick={() => setSelectedIds(CROPS.map((c) => c.id))}
                className="cursor-pointer font-semibold text-[#1e4d3b] hover:underline"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedIds(CROPS.filter((c) => c.defaultSelected).map((c) => c.id))
                }
                className="cursor-pointer font-semibold text-[#5a665e] hover:underline"
              >
                Top 10
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="cursor-pointer font-semibold text-[#5a665e] hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Color Legend */}
          <div className="no-print mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-[#faf7f0] px-4 py-2.5 text-xs text-[#3b4740]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-5 rounded-full bg-[#2563eb]" />
              Start Indoors
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-5 rounded-full bg-[#d97706]" />
              Harden Off
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-5 rounded-full bg-[#1e6f4c]" />
              Transplant Outdoors
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-5 rounded-full bg-[#c65d2e]" />
              Direct Sow
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#b91c1c]">
              <span className="h-3.5 w-0.5 border-l-2 border-dashed border-[#dc2626]" />
              Last Frost ({formatShortDate(lastFrostIso)})
            </span>
          </div>

          {/* Horizontal Timeline Matrix (Screen) */}
          <div className="no-print mt-4 overflow-x-auto">
            <div className="min-w-[820px]">
              {/* Month Header */}
              <div className="grid grid-cols-[280px_1fr] items-center border-b border-[#e5dfd2] pb-2 text-xs font-semibold text-[#5a665e]">
                <div className="pr-3">Crop &amp; Planting Dates</div>
                <div className="grid grid-cols-12 text-center">
                  {MONTHS.map((m) => (
                    <div key={m} className="border-l border-[#eee8db] first:border-l-0">
                      {m}
                    </div>
                  ))}
                </div>
              </div>

              {/* Crop Rows */}
              <div className="divide-y divide-[#f0eadf]">
                {visibleSchedules.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#5a665e]">
                    {!lastFrostIso ? "No automatic crop schedule for this source status. Choose a local planning date in Advanced settings." : <>No crops match your current filter. Uncheck &ldquo;My {PLANNING_YEAR} Garden only&rdquo; or click &ldquo;Select All&rdquo;.</>}
                  </div>
                ) : (
                  visibleSchedules.map((item) => {
                    const checked = selectedIds.includes(item.crop.id);
                    const indoorBar = item.startIndoors
                      ? windowBarStyle(item.startIndoors.start, item.startIndoors.end)
                      : null;
                    const hardenBar = item.hardenOff
                      ? windowBarStyle(item.hardenOff.start, item.hardenOff.end)
                      : null;
                    const transplantBar = item.transplant
                      ? windowBarStyle(item.transplant.start, item.transplant.end)
                      : null;
                    const directBar = item.directSow
                      ? windowBarStyle(item.directSow.start, item.directSow.end)
                      : null;

                    return (
                      <div
                        key={item.crop.id}
                        className={`grid grid-cols-[280px_1fr] items-center py-2.5 transition ${
                          checked ? "bg-white" : "bg-[#fcfbf8]/70 opacity-75"
                        }`}
                      >
                        {/* Left Column */}
                        <div className="flex items-start gap-2.5 pr-3">
                          <input data-clarity-mask="true"
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCrop(item.crop.id)}
                            aria-label={`Include ${item.crop.name} in My ${PLANNING_YEAR} Garden`}
                            className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[#b9b09f] accent-[#1e4d3b]"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {item.crop.guideSlug ? (
                                <Link
                                  href={`/crops/${item.crop.guideSlug}`}
                                  onClick={() =>
                                    trackEvent("cta_click", {
                                      tool_name: "home_timeline",
                                      crop: item.crop.id,
                                      label: `crop_guide_${item.crop.guideSlug}`,
                                    })
                                  }
                                  className="truncate text-sm font-semibold text-[#1a241e] hover:text-[#1e4d3b] hover:underline"
                                >
                                  {item.crop.name}
                                </Link>
                              ) : (
                                <span className="truncate text-sm font-semibold text-[#1a241e]">
                                  {item.crop.name}
                                </span>
                              )}
                              <span className="rounded bg-[#f3eee2] px-1.5 py-0.5 text-[10px] font-medium text-[#5a665e]">
                                {item.crop.frostTolerance}
                              </span>
                            </div>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug text-[#5a665e]">
                              {item.startIndoors ? (
                                <span className="whitespace-nowrap">
                                  Indoors: {formatDateRange(item.startIndoors.start, item.startIndoors.end)}
                                </span>
                              ) : item.directSow ? (
                                <span className="whitespace-nowrap">
                                  Direct sow: {formatDateRange(item.directSow.start, item.directSow.end)}
                                </span>
                              ) : null}
                              {item.transplant && (
                                <span className="whitespace-nowrap">
                                  · Out: {formatDateRange(item.transplant.start, item.transplant.end)}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Timeline Bar Track */}
                        <div className="relative h-9 rounded-lg bg-[#faf8f3]">
                          {/* Month grid dividers */}
                          <div className="pointer-events-none absolute inset-0 grid grid-cols-12">
                            {MONTHS.map((m) => (
                              <div
                                key={m}
                                className="border-l border-[#ece6d9] first:border-l-0"
                              />
                            ))}
                          </div>

                          {/* Last Spring Frost vertical guide */}
                          <div
                            style={{ left: frostMarkerLeft }}
                            title={`Est. Last Frost: ${formatLongDate(lastFrostIso)}`}
                            className="pointer-events-none absolute inset-y-0 z-20 border-l-2 border-dashed border-[#dc2626]/70"
                          />

                          {/* Start Indoors bar */}
                          {indoorBar && (
                            <div
                              style={{ left: indoorBar.left, width: indoorBar.width }}
                              title={`Start Indoors: ${formatDateRange(item.startIndoors!.start, item.startIndoors!.end)}`}
                              className="absolute top-1.5 z-10 h-2.5 rounded-full bg-[#2563eb] shadow-xs"
                            />
                          )}

                          {/* Harden Off bar */}
                          {hardenBar && (
                            <div
                              style={{ left: hardenBar.left, width: hardenBar.width }}
                              title={`Harden Off: ${formatDateRange(item.hardenOff!.start, item.hardenOff!.end)}`}
                              className="absolute top-1.5 z-10 h-2.5 rounded-full bg-[#d97706]"
                            />
                          )}

                          {/* Transplant bar */}
                          {transplantBar && (
                            <div
                              style={{ left: transplantBar.left, width: transplantBar.width }}
                              title={`Transplant Outdoors: ${formatDateRange(item.transplant!.start, item.transplant!.end)}`}
                              className="absolute top-1.5 z-10 h-2.5 rounded-full bg-[#1e6f4c]"
                            />
                          )}

                          {/* Direct Sow bar (slightly lower row if crop also transplants) */}
                          {directBar && (
                            <div
                              style={{ left: directBar.left, width: directBar.width }}
                              title={`Direct Sow Outdoors: ${formatDateRange(item.directSow!.start, item.directSow!.end)}`}
                              className={`absolute z-10 h-2.5 rounded-full bg-[#c65d2e] ${
                                transplantBar ? "bottom-1.5" : "top-3"
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Print-Only Crisp Table */}
          <div className="print-only mt-4">
            <p className="mb-3 text-xs">
              Generated by FrostByZip (https://frostbyzip.com) · ZIP {activeZip} · USDA Zone {activeZone} · {planner.source} · Planning date: {formatLongDate(lastFrostIso)} · Climate normals are not a forecast; verify local conditions.
            </p>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="py-1.5 pr-2">Crop</th>
                  <th className="py-1.5 pr-2">Start Indoors</th>
                  <th className="py-1.5 pr-2">Harden Off</th>
                  <th className="py-1.5 pr-2">Transplant</th>
                  <th className="py-1.5 pr-2">Direct Sow</th>
                  <th className="py-1.5">Soil Temp / Depth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {exportList.map((item) => (
                  <tr key={item.crop.id}>
                    <td className="py-1.5 pr-2 font-semibold">{item.crop.name}</td>
                    <td className="py-1.5 pr-2">
                      {item.startIndoors
                        ? formatDateRange(item.startIndoors.start, item.startIndoors.end)
                        : "Direct sow"}
                    </td>
                    <td className="py-1.5 pr-2">
                      {item.hardenOff
                        ? formatDateRange(item.hardenOff.start, item.hardenOff.end)
                        : "—"}
                    </td>
                    <td className="py-1.5 pr-2">
                      {item.transplant
                        ? formatDateRange(item.transplant.start, item.transplant.end)
                        : "—"}
                    </td>
                    <td className="py-1.5 pr-2">
                      {item.directSow
                        ? formatDateRange(item.directSow.start, item.directSow.end)
                        : "—"}
                    </td>
                    <td className="py-1.5">
                      {item.crop.soilTempMinF}°F+ / {item.crop.seedDepthIn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece5d8] pt-3 text-xs text-[#606d64]">
            <span>
              Tip: Click any linked crop name above for soil temperature, spacing, and frost-protection advice.
            </span>
            <button
              type="button"
              onClick={handleDownloadIcs}
                disabled={!lastFrostIso || exportList.length === 0}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1e4d3b] hover:underline"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export {exportList.length} selected crops to Apple / Google Calendar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
