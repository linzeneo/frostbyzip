import type { ComputedCropSchedule } from "./crops";
import { addDays, formatDateRange, formatLongDate } from "./frost-data";

export interface ExportContext {
  zip?: string;
  zone?: string;
  lastFrostIso: string;
  source?: "custom" | "zone-estimate" | "noaa";
  sourceDetail?: string;
  isExample?: boolean;
}

export function exportSource(context: ExportContext): string {
  if (context.sourceDetail) return `${context.sourceDetail}. Climate normals are not a weather forecast. Verify local conditions.`;
  return `${context.source === "custom" || (!context.zone && !context.source) ? "Custom planning date" : "Zone-level rough estimate"}${context.isExample ? " (example ZIP 10001)" : ""}. No NOAA station statistics or forecast. Verify local conditions.`;
}

function toIcsDate(iso: string): string {
  return iso.replace(/-/g, "");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function foldIcsLine(line: string): string {
  const chunks: string[] = [];
  let chunk = "";
  const encoder = new TextEncoder();
  for (const char of line) {
    if (encoder.encode(chunk + char).length > 75) { chunks.push(chunk); chunk = " "; }
    chunk += char;
  }
  chunks.push(chunk);
  return chunks.join("\r\n");
}

function buildVEvent({
  uid,
  dtStamp,
  startIso,
  summary,
  description,
}: {
  uid: string;
  dtStamp: string;
  startIso: string;
  summary: string;
  description: string;
}): string[] {
  const endIso = addDays(startIso, 1);
  return [
    "BEGIN:VEVENT",
    foldIcsLine(`UID:${uid}`),
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${toIcsDate(startIso)}`,
    `DTEND;VALUE=DATE:${toIcsDate(endIso)}`,
    foldIcsLine(`SUMMARY:${escapeIcsText(summary)}`),
    foldIcsLine(`DESCRIPTION:${escapeIcsText(description)}`),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:-P2D",
    foldIcsLine(`DESCRIPTION:${escapeIcsText(summary)}`),
    "END:VALARM",
    "END:VEVENT",
  ];
}

/**
 * Generates an RFC 5545 compliant .ics calendar file with all-day VEVENT reminders
 * for indoor seed starting, hardening off, transplanting, direct sowing, and last frost.
 */
export function generateIcsCalendar(
  schedules: ComputedCropSchedule[],
  context: ExportContext
): string {
  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const locationLabel = context.zip
    ? `ZIP ${context.zip}${context.zone ? ` (USDA Zone ${context.zone})` : ""}`
    : context.zone
      ? `USDA Zone ${context.zone}`
      : "Custom Frost Date";

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FrostByZip//2027 Seed Starting Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    foldIcsLine(`X-WR-CALDESC:${escapeIcsText(exportSource(context))}`),
    foldIcsLine(`X-WR-CALNAME:${escapeIcsText(`FrostByZip 2027 Garden (${locationLabel})`)}`),
  ];

  // Anchor event for estimated last spring frost date
  if (context.lastFrostIso) lines.push(
    ...buildVEvent({
      uid: `fbz-last-frost-${context.lastFrostIso}@frostbyzip.com`,
      dtStamp,
      startIso: context.lastFrostIso,
      summary: `${context.source === "custom" || !context.zone ? "Custom Planning Date" : context.source === "noaa" ? "NOAA 50% Spring Freeze Date" : "Rough Frost Planning Date"} (${locationLabel})`,
      description: `${exportSource(context)} Location: ${locationLabel}.`,
    })
  );

  for (const item of context.lastFrostIso ? schedules : []) {
    const { crop, startIndoors, hardenOff, transplant, directSow } = item;
    const specs = `Soil temp: ${crop.soilTempOptF} (min ${crop.soilTempMinF}°F). Seed depth: ${crop.seedDepthIn}. Spacing: ${crop.spacingIn}. Tip: ${crop.quickTip}`;

    if (startIndoors) {
      lines.push(
        ...buildVEvent({
          uid: `fbz-${crop.id}-indoors-${startIndoors.start}@frostbyzip.com`,
          dtStamp,
          startIso: startIndoors.start,
          summary: `Start ${crop.name} Seeds Indoors`,
          description: `Indoor seed starting window: ${formatDateRange(startIndoors.start, startIndoors.end)}. ${specs}`,
        })
      );
    }

    if (hardenOff) {
      lines.push(
        ...buildVEvent({
          uid: `fbz-${crop.id}-harden-${hardenOff.start}@frostbyzip.com`,
          dtStamp,
          startIso: hardenOff.start,
          summary: `Harden Off ${crop.name} Seedlings`,
          description: `Gradually acclimate ${crop.name} seedlings to outdoor sun and wind (${formatDateRange(hardenOff.start, hardenOff.end)}) before transplanting.`,
        })
      );
    }

    if (transplant) {
      lines.push(
        ...buildVEvent({
          uid: `fbz-${crop.id}-transplant-${transplant.start}@frostbyzip.com`,
          dtStamp,
          startIso: transplant.start,
          summary: `Transplant ${crop.name} Outdoors`,
          description: `Transplant window: ${formatDateRange(transplant.start, transplant.end)}. ${specs}`,
        })
      );
    }

    if (directSow) {
      lines.push(
        ...buildVEvent({
          uid: `fbz-${crop.id}-sow-${directSow.start}@frostbyzip.com`,
          dtStamp,
          startIso: directSow.start,
          summary: `Direct Sow ${crop.name} Seeds`,
          description: `Direct sow window: ${formatDateRange(directSow.start, directSow.end)}. ${specs}`,
        })
      );
    }
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvSchedule(
  schedules: ComputedCropSchedule[],
  context: ExportContext
): string {
  const header = [
    "Crop",
    "Category",
    "Frost Tolerance",
    "Start Indoors",
    "Harden Off",
    "Transplant Outdoors",
    "Direct Sow Outdoors",
    "Est. First Harvest",
    "Min Soil Temp (F)",
    "Seed Depth",
    "Spacing",
    "Planning Date Reference",
    "Source and Limitations",
    "ZIP",
    "USDA Zone",
  ];

  const rows = (context.lastFrostIso ? schedules : []).map((s) => [
    s.crop.name,
    s.crop.category,
    s.crop.frostTolerance,
    s.startIndoors ? formatDateRange(s.startIndoors.start, s.startIndoors.end) : "Direct sow only",
    s.hardenOff ? formatDateRange(s.hardenOff.start, s.hardenOff.end) : "—",
    s.transplant ? formatDateRange(s.transplant.start, s.transplant.end) : "—",
    s.directSow ? formatDateRange(s.directSow.start, s.directSow.end) : "Start indoors",
    formatLongDate(s.estFirstHarvest),
    s.crop.soilTempMinF,
    s.crop.seedDepthIn,
    s.crop.spacingIn,
    context.lastFrostIso,
    exportSource(context),
    context.zip || "",
    context.zone || "",
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n")
    .concat("\r\n");
}

export function generatePlainTextSchedule(
  schedules: ComputedCropSchedule[],
  context: ExportContext
): string {
  const heading = [
    "FrostByZip — 2027 Seed Starting Schedule",
    `Planning Date: ${formatLongDate(context.lastFrostIso)}${context.zip ? ` | ZIP ${context.zip}` : ""}${context.zone ? ` (USDA Zone ${context.zone})` : ""}`,
    exportSource(context),
    "",
  ];

  const lines = schedules.map((s) => {
    const parts: string[] = [];
    if (s.startIndoors) {
      parts.push(`Start Indoors: ${formatDateRange(s.startIndoors.start, s.startIndoors.end)}`);
    }
    if (s.transplant) {
      parts.push(`Transplant: ${formatDateRange(s.transplant.start, s.transplant.end)}`);
    }
    if (s.directSow) {
      parts.push(`Direct Sow: ${formatDateRange(s.directSow.start, s.directSow.end)}`);
    }
    return `• ${s.crop.name} (${s.crop.frostTolerance}) — ${parts.join(" | ")}`;
  });

  return [...heading, ...lines].join("\n");
}

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
