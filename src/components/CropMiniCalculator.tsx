"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, MapPin, RotateCcw, Search } from "lucide-react";
import { CROP_BY_ID, calculateCropSchedule } from "@/lib/crops";
import {
  EXAMPLE_ZIPS,
  addDays,
  formatDateRange,
  formatLongDate,
  getZoneDatesForYear,
  lookupZipFrostData,
  normalizeZipInput,
  type UsdaZone,
} from "@/lib/frost-data";
import { downloadTextFile, generateIcsCalendar } from "@/lib/exporters";
import { trackEvent } from "@/lib/analytics";
import { PLANNING_YEAR } from "@/lib/site";

import { usePlanner } from "@/lib/planner-state";

interface CropMiniCalculatorProps {
  cropId: string;
}

const DEFAULT_DATES = getZoneDatesForYear("7b", PLANNING_YEAR);

export function CropMiniCalculator({ cropId }: CropMiniCalculatorProps) {
  const crop = CROP_BY_ID[cropId];
  const [zipInput, setZipInput] = useState("10001");
  const planner = usePlanner();
  const { zip: activeZip, zone: activeZone, lastFrostIso } = planner.plan;
  const baseFrostIso = planner.dates.lastSpringFrostIso;
  const setLastFrostIso = planner.setDate;
  useEffect(() => setZipInput(activeZip), [activeZip]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const schedule = useMemo(
    () => lastFrostIso ? calculateCropSchedule(crop, lastFrostIso) : null,
    [crop, lastFrostIso]
  );

  const handleLookup = async (raw: string) => {
    const cleaned = normalizeZipInput(raw);
    setZipInput(cleaned);
    setErrorMsg(null);
    const t0 = performance.now();
    trackEvent("tool_start", { tool_name: `crop_calc_${crop.id}`, crop: crop.id });

    if (!/^\d{5}$/.test(cleaned)) {
      setErrorMsg("Enter a valid 5-digit US ZIP code or adjust the date manually.");
      trackEvent("tool_error", {
        tool_name: `crop_calc_${crop.id}`,
        crop: crop.id,
        success: false,
        error_code: "INVALID_ZIP",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await lookupZipFrostData(cleaned, PLANNING_YEAR);
      planner.applyLookup(res);
      trackEvent("tool_complete", {
        tool_name: `crop_calc_${crop.id}`,
        crop: crop.id,
        zone: res.zone,
        success: true,
        latency_ms: Math.round(performance.now() - t0),
      });
    } catch (err) {
      setErrorMsg("ZIP code not found—set your local frost date manually using the date picker.");
      trackEvent("tool_error", {
        tool_name: `crop_calc_${crop.id}`,
        crop: crop.id,
        success: false,
        error_code: err instanceof Error ? err.message : "LOOKUP_FAILED",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!schedule) return;
    const ics = generateIcsCalendar([schedule], {
      ...planner.exportContext,
    });
    downloadTextFile(
      ics,
      `frostbyzip-${crop.id}-2027-${activeZip}.ics`,
      "text/calendar;charset=utf-8"
    );
    trackEvent("result_download", {
      tool_name: `crop_calc_${crop.id}`,
      crop: crop.id,
      format: "ics",
      zone: activeZone,
      success: true,
    });
  };

  return (
    <section data-clarity-mask="true"
      aria-label={`2027 ${crop.name} planting date calculator`}
      className="rounded-2xl border border-[#c9ddd0] bg-white p-5 shadow-[0_6px_28px_rgba(26,36,30,0.05)] sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-[#ece5d8] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLookup(zipInput);
          }}
          className="flex-1"
        >
          <label
            htmlFor={`crop-zip-${crop.id}`}
            className="block text-xs font-semibold uppercase tracking-wider text-[#1e4d3b]"
          >
            Calculate Your {PLANNING_YEAR} {crop.name} Dates by US ZIP Code
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            <div className="relative min-w-[180px] flex-1">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5a665e]"
                aria-hidden="true"
              />
              <input data-clarity-mask="true"
                id={`crop-zip-${crop.id}`}
                type="text"
                inputMode="numeric"
                maxLength={32}
                value={zipInput}
                onChange={(e) => setZipInput(normalizeZipInput(e.target.value))}
                placeholder="5-digit ZIP"
                className="w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] py-2.5 pr-3 pl-9 text-sm font-semibold text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1e4d3b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163b2d]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              {loading ? "Checking…" : "Calculate"}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXAMPLE_ZIPS.map((ex) => (
              <button
                key={ex.zip}
                type="button"
                onClick={() => void handleLookup(ex.zip)}
                className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  activeZip === ex.zip
                    ? "border-[#1e4d3b] bg-[#1e4d3b] text-white"
                    : "border-[#dcd3c2] bg-[#faf7f0] text-[#3a473f] hover:border-[#1e4d3b]"
                }`}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div>
            <label
              htmlFor={`crop-date-${crop.id}`}
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#526057]"
            >
              Last Frost Override
            </label>
            <div className="mt-1 flex items-center gap-1.5">
              <input data-clarity-mask="true"
                id={`crop-date-${crop.id}`}
                type="date"
                value={lastFrostIso}
                onChange={(e) => e.target.value && setLastFrostIso(e.target.value)}
                className="rounded-lg border border-[#cfc6b4] bg-[#faf8f3] px-2.5 py-2 text-xs font-semibold text-[#1a241e]"
              />
              <button
                type="button"
                onClick={() => setLastFrostIso((d) => addDays(d, -7))}
                className="cursor-pointer rounded-lg border border-[#d6cdbc] bg-[#faf7f0] px-2 py-2 text-xs font-semibold text-[#2d3831]"
              >
                −7d
              </button>
              <button
                type="button"
                onClick={() => setLastFrostIso((d) => addDays(d, 7))}
                className="cursor-pointer rounded-lg border border-[#d6cdbc] bg-[#faf7f0] px-2 py-2 text-xs font-semibold text-[#2d3831]"
              >
                +7d
              </button>
              {lastFrostIso !== baseFrostIso && (
                <button
                  type="button"
                  onClick={() => planner.update({lastFrostIso: baseFrostIso, isCustom: false})}
                  aria-label="Reset frost date"
                  className="cursor-pointer rounded-lg border border-[#e6c3b2] bg-[#fdf3ee] p-2 text-[#9a3f15]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="mt-3 rounded-lg bg-[#fdf3ee] px-3 py-2 text-xs font-medium text-[#9a3f15]">
          {errorMsg}
        </p>
      )}

      <p className="mt-3 text-sm">{planner.source}. Climate normals are not a weather forecast.</p>
      {!schedule && <p role="status">No reliable frost date. Set an explicit local planting date to generate a custom schedule.</p>}
      {schedule && <>
      {/* Computed Crop Dates Grid */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#dbeafe] bg-[#f0f6ff] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1d4ed8]">
            Start Seeds Indoors
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#1a241e]">
            {schedule.startIndoors
              ? formatDateRange(schedule.startIndoors.start, schedule.startIndoors.end)
              : "Direct sow only"}
          </p>
          <p className="mt-0.5 text-xs text-[#4b5850]">
            {crop.startIndoorsWeeksBefore
              ? `${crop.startIndoorsWeeksBefore[1]}–${crop.startIndoorsWeeksBefore[0]} wks before last frost`
              : "Do not transplant"}
          </p>
        </div>

        <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b45309]">
            Harden Off Seedlings
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#1a241e]">
            {schedule.hardenOff
              ? formatDateRange(schedule.hardenOff.start, schedule.hardenOff.end)
              : "Not needed"}
          </p>
          <p className="mt-0.5 text-xs text-[#4b5850]">
            {crop.hardenOffDays > 0
              ? `${crop.hardenOffDays} days before planting out`
              : "Direct-sown outdoors"}
          </p>
        </div>

        <div className="rounded-xl border border-[#c9ddd0] bg-[#edf5f0] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1e4d3b]">
            {schedule.transplant ? "Transplant Outdoors" : "Direct Sow Outdoors"}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#143528]">
            {schedule.transplant
              ? formatDateRange(schedule.transplant.start, schedule.transplant.end)
              : schedule.directSow
                ? formatDateRange(schedule.directSow.start, schedule.directSow.end)
                : "—"}
          </p>
          <p className="mt-0.5 text-xs text-[#3b594b]">
            {schedule.transplant && schedule.directSow
              ? `Direct sow: ${formatDateRange(schedule.directSow.start, schedule.directSow.end)}`
              : `Min soil temp: ${crop.soilTempMinF}°F`}
          </p>
        </div>

        <div className="rounded-xl border border-[#e5dfd2] bg-[#faf7f0] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526057]">
            Est. First Harvest
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#1a241e]">
            {formatLongDate(schedule.estFirstHarvest, false)}
          </p>
          <p className="mt-0.5 text-xs text-[#526057]">
            ~{crop.daysToMaturity} days · ZIP {activeZip} (Zone {activeZone})
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526057]">
        <span>
          Using Last Spring Frost: <strong className="text-[#1a241e]">{formatLongDate(lastFrostIso)}</strong>
        </span>
        <button
          type="button"
          onClick={handleDownloadIcs}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1e4d3b] px-3.5 py-2 font-semibold text-white hover:bg-[#163b2d]"
        >
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          Add {crop.name} Dates to Calendar (.ics)
        </button>
      </div>
      </>}
    </section>
  );
}
