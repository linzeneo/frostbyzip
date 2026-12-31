import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { addDays, formatDateRange, getZoneDatesForYear, isValidIsoDate, lookupZipFrostData } from "../src/lib/frost-data";
import { CROPS, CROP_BY_ID, calculateAllCropSchedules, calculateCropSchedule } from "../src/lib/crops";
import { DEFAULT_PLAN, restorePlan } from "../src/lib/planner-state";
import { generateCsvSchedule, generateIcsCalendar, generatePlainTextSchedule } from "../src/lib/exporters";
import { sanitizeAnalyticsParams, trackEvent } from "../src/lib/analytics";
import { overlapsMonth } from "../src/components/PlantingCalendarTool";

test("ZIP lookups preserve leading zeros and reject malformed, absent and prototype keys", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => new Response(fs.readFileSync(`public${url}`, "utf8"));
  try {
    const result = await lookupZipFrostData("02108");
    assert.equal(result.zip, "02108");
    assert.ok(result.zone);
    for (const zip of ["00000", "99999", "09001", "1234", "123456", "abc10001", "10001-1234", "12!345", "__proto__", "toString"]) {
      await assert.rejects(lookupZipFrostData(zip), /INVALID_ZIP|ZIP_NOT_FOUND/);
    }
  } finally { globalThis.fetch = original; }
});

test("warm zone lookups do not invent a frost date, season or crop schedule", () => {
  for (const zone of ["10b", "11a", "11b", "12a", "12b", "13a", "13b"] as const) {
    const d = getZoneDatesForYear(zone);
    assert.equal(d.lastSpringFrostIso, "");
    assert.equal(d.firstFallFrostIso, "");
    assert.equal(d.growingSeasonDays, 0);
    assert.deepEqual(calculateAllCropSchedules(d.lastSpringFrostIso), []);
    const ics = generateIcsCalendar([], { zone, lastFrostIso: "" });
    assert.ok(!ics.includes("BEGIN:VEVENT"));
  }
});

test("cross-year seed windows preserve years and do not appear in a wrong calendar month", () => {
  const s = calculateCropSchedule(CROP_BY_ID.peppers, "2027-01-15");
  assert.ok(s.startIndoors!.start.startsWith("2026-"));
  assert.ok(formatDateRange(s.startIndoors!.start, s.startIndoors!.end).includes("2026"));
  assert.equal(overlapsMonth("2026-11-01", "2026-12-31", 1), false);
  assert.equal(overlapsMonth("2026-12-25", "2027-01-05", 1), true);
  assert.equal(overlapsMonth("2027-12-25", "2028-01-05", 1), false);
  assert.equal(overlapsMonth("2027-12-25", "2028-01-05", 12), true);
  assert.equal(addDays("2027-01-01", -1), "2026-12-31");
  assert.equal(isValidIsoDate("2027-02-30"), false);
});

test("stored plans restore custom date, ZIP, zone and empty garden without changing meaning", () => {
  const plan = { ...DEFAULT_PLAN, zip: "02108", lastFrostIso: "2027-05-01", isCustom: true, isExample: false, selectedIds: [] };
  assert.deepEqual(restorePlan(JSON.stringify(plan)), plan);
  assert.deepEqual(restorePlan("bad json"), DEFAULT_PLAN);
  assert.deepEqual(restorePlan(JSON.stringify({ ...plan, zone: "toString" })), DEFAULT_PLAN);
  assert.deepEqual(restorePlan(JSON.stringify({ ...plan, lastFrostIso: "2027-02-30" })), DEFAULT_PLAN);
  assert.deepEqual(restorePlan(JSON.stringify({ ...plan, selectedIds: ["unknown"] })), DEFAULT_PLAN);
  assert.deepEqual(restorePlan(JSON.stringify({ ...plan, isCustom: false })), DEFAULT_PLAN);
});

test("exports carry source labels, full cross-year dates and standards compliant UTF-8 folds", () => {
  const schedules = calculateAllCropSchedules("2027-01-15", [CROP_BY_ID.peppers]);
  const context = { zip: "02108", zone: "7b", lastFrostIso: "2027-01-15", source: "custom" as const };
  const csv = generateCsvSchedule(schedules, context);
  const ics = generateIcsCalendar(schedules, context);
  const text = generatePlainTextSchedule(schedules, context);
  assert.ok(csv.includes("2026"));
  for (const exportText of [csv, ics.replace(/\r\n /g, ""), text]) {
    assert.ok(exportText.includes("Custom planning date"));
    assert.ok(!exportText.includes("Historical average"));
  }
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(ics.includes("DTSTART;VALUE=DATE:2026"));
  const empty = generateIcsCalendar([], context);
  assert.equal((empty.match(/BEGIN:VEVENT/g) || []).length, 1, "Empty garden only retains the explicit anchor event");
  assert.equal(generateCsvSchedule([], context).trim().split("\r\n").length, 1);
  assert.ok(generatePlainTextSchedule([], context).includes("Custom planning date"));
});

test("analytics strips postal identifiers, arbitrary labels and UTM values", () => {
  const params = sanitizeAnalyticsParams({ zip: "02108", zip_prefix: "021", label: "ZIP 02108", tool_name: "frost_zip_lookup", success: true, error_code: "12345" });
  assert.deepEqual(params, { tool_name: "frost_zip_lookup", success: true });
  const event = trackEvent("tool_complete", { zip: "10001", zone: "7b" });
  assert.equal(event.zip, undefined);
  assert.equal(event.zone, "7b");
  assert.equal(CROPS.length, 24);
});

test("local preview and essential consent never send GA4 or Clarity events, with mocked providers", () => {
  const originalWindow = globalThis.window;
  const originalOptIn = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS;
  let gaCalls = 0, clarityCalls = 0;
  const mock = { location: { hostname: "127.0.0.1", pathname: "/10001" }, innerWidth: 390,
    localStorage: { getItem: () => "accepted" }, gtag: () => { gaCalls++; }, clarity: () => { clarityCalls++; } };
  try {
    process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = "true";
    globalThis.window = mock as unknown as Window & typeof globalThis;
    const event = trackEvent("tool_complete", { tool_name: "frost_zip_lookup", zip: "10001" });
    assert.equal(event.page_path, "/not-found");
    assert.equal(gaCalls, 0);
    assert.equal(clarityCalls, 0);
    mock.location.hostname = "test.invalid";
    mock.localStorage.getItem = () => "essential";
    trackEvent("result_download", { format: "ics" });
    assert.equal(gaCalls, 0);
    assert.equal(clarityCalls, 0);
    mock.localStorage.getItem = () => "accepted";
    trackEvent("result_download", { format: "csv" });
    assert.equal(gaCalls, 1, "Only mock providers run, never network requests");
    assert.equal(clarityCalls, 1);
  } finally {
    if (originalWindow === undefined) Reflect.deleteProperty(globalThis, "window"); else globalThis.window = originalWindow;
    if (originalOptIn === undefined) delete process.env.NEXT_PUBLIC_ENABLE_ANALYTICS; else process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = originalOptIn;
  }
});
