"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Layers, Printer } from "lucide-react";
import {
  SOIL_MIX_PRESETS,
  calculateRaisedBedSoil,
  type SoilMixPreset,
  type SoilMixRatios,
} from "@/lib/soil";
import { trackEvent } from "@/lib/analytics";

const BED_PRESETS = [
  { label: "4×8 ft (Classic)", lengthFt: 8, widthFt: 4, depthIn: 12 },
  { label: "4×4 ft (Square Foot)", lengthFt: 4, widthFt: 4, depthIn: 12 },
  { label: "3×6 ft (Compact)", lengthFt: 6, widthFt: 3, depthIn: 12 },
  { label: "2×8 ft (Deep Patio)", lengthFt: 8, widthFt: 2, depthIn: 18 },
];

export function RaisedBedSoilTool() {
  const [lengthFt, setLengthFt] = useState(8);
  const [widthFt, setWidthFt] = useState(4);
  const [depthIn, setDepthIn] = useState(12);
  const [bedCount, setBedCount] = useState(1);
  const [preset, setPreset] = useState<SoilMixPreset>("veggie");
  const [ratios, setRatios] = useState<SoilMixRatios>(SOIL_MIX_PRESETS.veggie.ratios);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      calculateRaisedBedSoil({
        lengthFt,
        widthFt,
        depthIn,
        bedCount,
        ratios,
      }),
    [lengthFt, widthFt, depthIn, bedCount, ratios]
  );

  const applyPreset = (next: Exclude<SoilMixPreset, "custom">) => {
    setPreset(next);
    setRatios(SOIL_MIX_PRESETS[next].ratios);
    trackEvent("tool_complete", {
      tool_name: "raised_bed_soil_calculator",
      label: `mix_${next}`,
      success: true,
    });
  };

  const updateRatio = (key: keyof SoilMixRatios, val: number) => {
    setPreset("custom");
    setRatios((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(100, Number.isFinite(val) ? val : 0)),
    }));
  };

  const handleCopySummary = async () => {
    const lines = [
      "FrostByZip Raised Bed Soil Calculation",
      `Dimensions: ${bedCount} bed(s) × ${lengthFt} ft × ${widthFt} ft × ${depthIn} in deep`,
      `Total Volume: ${result.cubicFeet.toFixed(1)} cu ft (${result.cubicYards.toFixed(2)} cu yd / ${Math.round(result.liters)} L)`,
      `Bag Count: ${result.bags15CuFt} × 1.5 cu ft bags OR ${result.bags20CuFt} × 2.0 cu ft bags`,
      "",
      "Mix Breakdown:",
      ...result.components.map(
        (c) =>
          `• ${c.label} (${c.pct}%): ${c.cubicFeet.toFixed(1)} cu ft (${c.cubicYards.toFixed(2)} cu yd / ~${c.bags15CuFt} × 1.5 cu ft bags)`
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
      trackEvent("result_copy", {
        tool_name: "raised_bed_soil_calculator",
        success: true,
      });
    } catch {
      trackEvent("tool_error", {
        tool_name: "raised_bed_soil_calculator",
        success: false,
        error_code: "CLIPBOARD_UNAVAILABLE",
      });
    }
  };

  const ratioTotal = ratios.topsoilPct + ratios.compostPct + ratios.aerationPct;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Input Form */}
      <section className="no-print rounded-2xl border border-[#dfd7c7] bg-white p-5 sm:p-6 lg:col-span-6">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#1e4d3b]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            1. Raised Bed Dimensions
          </h2>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {BED_PRESETS.map((bp) => (
            <button
              key={bp.label}
              type="button"
              onClick={() => {
                setLengthFt(bp.lengthFt);
                setWidthFt(bp.widthFt);
                setDepthIn(bp.depthIn);
                trackEvent("tool_complete", {
                  tool_name: "raised_bed_soil_calculator",
                  label: bp.label,
                  success: true,
                });
              }}
              className="cursor-pointer rounded-full border border-[#d6cdbc] bg-[#faf7f0] px-3 py-1 text-xs font-medium text-[#2d3831] hover:border-[#1e4d3b] hover:bg-[#ebf3ee]"
            >
              {bp.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="bed-length" className="block text-xs font-semibold text-[#4b5850]">
              Length (feet)
            </label>
            <input
              id="bed-length"
              type="number"
              min={1}
              max={100}
              step={0.5}
              value={lengthFt}
              onChange={(e) => setLengthFt(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="bed-width" className="block text-xs font-semibold text-[#4b5850]">
              Width (feet)
            </label>
            <input
              id="bed-width"
              type="number"
              min={1}
              max={50}
              step={0.5}
              value={widthFt}
              onChange={(e) => setWidthFt(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="bed-depth" className="block text-xs font-semibold text-[#4b5850]">
              Soil Depth (inches)
            </label>
            <input
              id="bed-depth"
              type="number"
              min={2}
              max={48}
              step={1}
              value={depthIn}
              onChange={(e) => setDepthIn(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="bed-count" className="block text-xs font-semibold text-[#4b5850]">
              Number of Beds
            </label>
            <input
              id="bed-count"
              type="number"
              min={1}
              max={50}
              step={1}
              value={bedCount}
              onChange={(e) => setBedCount(Math.max(1, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-[#cfc6b4] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] outline-none focus:border-[#1e4d3b] focus:bg-white"
            />
          </div>
        </div>

        {/* Soil Mix Preset & Custom Ratios */}
        <div className="mt-6 border-t border-[#ece5d8] pt-5">
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            2. Soil Blend Ratio
          </h2>
          <div className="mt-3 space-y-2">
            {(Object.keys(SOIL_MIX_PRESETS) as Array<Exclude<SoilMixPreset, "custom">>).map(
              (key) => {
                const item = SOIL_MIX_PRESETS[key];
                const active = preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className={`w-full cursor-pointer rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-[#1e4d3b] bg-[#edf5f0]"
                        : "border-[#e2dacb] bg-[#faf8f3] hover:border-[#1e4d3b]"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#1a241e]">{item.name}</p>
                    <p className="mt-0.5 text-xs text-[#526057]">{item.description}</p>
                  </button>
                );
              }
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="ratio-topsoil" className="block text-[11px] font-semibold text-[#4b5850]">
                Topsoil / Base (%)
              </label>
              <input
                id="ratio-topsoil"
                type="number"
                min={0}
                max={100}
                value={ratios.topsoilPct}
                onChange={(e) => updateRatio("topsoilPct", Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#cfc6b4] bg-white px-2.5 py-2 text-sm font-semibold text-[#1a241e]"
              />
            </div>
            <div>
              <label htmlFor="ratio-compost" className="block text-[11px] font-semibold text-[#4b5850]">
                Compost (%)
              </label>
              <input
                id="ratio-compost"
                type="number"
                min={0}
                max={100}
                value={ratios.compostPct}
                onChange={(e) => updateRatio("compostPct", Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#cfc6b4] bg-white px-2.5 py-2 text-sm font-semibold text-[#1a241e]"
              />
            </div>
            <div>
              <label htmlFor="ratio-aeration" className="block text-[11px] font-semibold text-[#4b5850]">
                Perlite / Verm. (%)
              </label>
              <input
                id="ratio-aeration"
                type="number"
                min={0}
                max={100}
                value={ratios.aerationPct}
                onChange={(e) => updateRatio("aerationPct", Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#cfc6b4] bg-white px-2.5 py-2 text-sm font-semibold text-[#1a241e]"
              />
            </div>
          </div>

          {!result.isValidRatio && (
            <p className="mt-2 text-xs font-medium text-[#b85627]">
              Current ratio sum is {ratioTotal}% — results below are normalized automatically to 100%.
            </p>
          )}
        </div>
      </section>

      {/* Output Summary */}
      <section className="print-card flex flex-col justify-between rounded-2xl border border-[#c9ddd0] bg-white p-5 sm:p-6 lg:col-span-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1e4d3b]">
                Total Soil Required
              </p>
              <p className="mt-1 font-display text-4xl font-bold text-[#143528]">
                {result.cubicFeet.toFixed(1)} <span className="text-xl font-semibold">cu ft</span>
              </p>
              <p className="mt-1 text-sm text-[#4b5850]">
                <strong>{result.cubicYards.toFixed(2)} cubic yards</strong> ({Math.round(result.liters).toLocaleString()} liters) for {bedCount} bed{bedCount > 1 ? "s" : ""}
              </p>
            </div>
            <div className="no-print flex gap-1.5">
              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#cfc6b4] bg-[#faf7f0] px-2.5 py-1.5 text-xs font-semibold text-[#1a241e] hover:border-[#1e4d3b]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#1e4d3b]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={() => {
                  trackEvent("result_download", {
                    tool_name: "raised_bed_soil_calculator",
                    format: "pdf",
                    success: true,
                  });
                  window.print();
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#cfc6b4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1a241e] hover:border-[#1e4d3b]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>
          </div>

          {/* Bag Counts */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#dce8e0] bg-[#edf5f0] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#3b594b]">
                1.5 cu ft Bags
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[#143528]">
                {result.bags15CuFt}
              </p>
              <p className="text-[11px] text-[#526057]">Standard raised-bed bags</p>
            </div>
            <div className="rounded-xl border border-[#e5dfd2] bg-[#faf7f0] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#526057]">
                2.0 cu ft Bags
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[#1a241e]">
                {result.bags20CuFt}
              </p>
              <p className="text-[11px] text-[#526057]">Large garden center bags</p>
            </div>
            <div className="rounded-xl border border-[#e5dfd2] bg-[#faf7f0] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#526057]">
                0.75 cu ft Bags
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[#1a241e]">
                {result.bags075CuFt}
              </p>
              <p className="text-[11px] text-[#526057]">40 lb topsoil/compost bags</p>
            </div>
          </div>

          {/* Ingredient Breakdown */}
          <div className="mt-6">
            <h3 className="font-display text-lg font-bold text-[#1a241e]">
              Ingredient Mix Shopping List
            </h3>
            <div className="mt-3 divide-y divide-[#efe9dc] rounded-xl border border-[#e5dfd2]">
              {result.components.map((c) => (
                <div
                  key={c.label}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#1a241e]">
                      {c.label} <span className="text-[#1e4d3b]">({c.pct}%)</span>
                    </p>
                    <p className="text-xs text-[#5a665e]">
                      ~{c.bags15CuFt} bags (1.5 cu ft)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#1a241e]">
                      {c.cubicFeet.toFixed(1)} cu ft
                    </p>
                    <p className="text-xs text-[#5a665e]">
                      {c.cubicYards.toFixed(2)} cu yd
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-[#f4efe4] p-4 text-xs leading-relaxed text-[#435048]">
          <strong className="text-[#1a241e]">Bulk delivery rule of thumb:</strong>{" "}
          If you need more than <strong>1.5 cubic yards</strong> (~40 cu ft / 27 bags of 1.5 cu ft soil), ordering bulk screened topsoil + compost from a local landscape supply yard usually saves 30–50% over bagged retail soil. Add 10% extra to account for watering settling.
        </div>
      </section>
    </div>
  );
}
