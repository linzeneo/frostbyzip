import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  ZONE_FROST_PROFILES,
  addDays,
  diffDays,
  getZoneDatesForYear,
  normalizeZipInput,
  type UsdaZone,
} from "../src/lib/frost-data";
import { CROPS, CROP_BY_ID, calculateAllCropSchedules, calculateCropSchedule } from "../src/lib/crops";
import { CROP_GUIDE_LIST } from "../src/lib/crop-guides";
import { generateCsvSchedule, generateIcsCalendar, generatePlainTextSchedule } from "../src/lib/exporters";
import { SOIL_MIX_PRESETS, calculateRaisedBedSoil } from "../src/lib/soil";
import { ALL_CANONICAL_ROUTES } from "../src/lib/site";

describe("USDA 2023 Sharded ZIP Dataset", () => {
  it("contains >= 35,000 US ZIPs and passes all 7 city spot checks", () => {
    const zipDir = path.resolve(process.cwd(), "public/data/zips");
    let total = 0;
    const all: Record<string, string> = {};

    for (let i = 0; i <= 9; i++) {
      const raw = fs.readFileSync(path.join(zipDir, `${i}.json`), "utf8");
      const sizeKb = Buffer.byteLength(raw, "utf8") / 1024;
      assert.ok(sizeKb >= 20 && sizeKb <= 80, `Shard ${i}.json size ${sizeKb.toFixed(1)}KB out of expected range`);
      const parsed = JSON.parse(raw) as Record<string, string>;
      total += Object.keys(parsed).length;
      Object.assign(all, parsed);
    }

    assert.ok(total >= 35000, `Expected >= 35,000 ZIPs, got ${total}`);
    assert.equal(all["10001"], "7b");
    assert.equal(all["60601"], "6b");
    assert.equal(all["78701"], "9a");
    assert.equal(all["98101"], "9a");
    assert.equal(all["80202"], "6a");
    assert.equal(all["33101"], "11a");
    assert.equal(all["99501"], "5a");
  });
});

describe("Frost Date & Crop Schedule Math", () => {
  it("retains labeled Zone 7b rough planning dates and growing season", () => {
    const dates = getZoneDatesForYear("7b", 2027);
    assert.equal(dates.lastSpringFrostIso, "2027-04-08");
    assert.equal(dates.firstFallFrostIso, "2027-11-03");
    assert.equal(dates.growingSeasonDays, diffDays("2027-04-08", "2027-11-03"));
    assert.equal(dates.profile.frostFree, false);
  });

  it("withholds unreliable dates in warm zones", () => {
    for (const z of ["10b", "11a", "11b"] as UsdaZone[]) {
      assert.equal(ZONE_FROST_PROFILES[z].frostFree, true, `Zone ${z} should be frostFree`);
      assert.ok(ZONE_FROST_PROFILES[z].frostFreeNote, `Zone ${z} should include guidance note`);
    }
  });

  it("supports exact 24 crops and 10 dedicated crop guides", () => {
    assert.equal(CROPS.length, 24);
    assert.equal(CROP_GUIDE_LIST.length, 10);
    assert.equal(ALL_CANONICAL_ROUTES.length, 18);
  });

  it("calculates tomato indoor start, harden off, and transplant windows accurately", () => {
    const lastFrost = "2027-04-15";
    const schedule = calculateCropSchedule(CROP_BY_ID["tomatoes"], lastFrost);
    assert.equal(schedule.startIndoors?.start, addDays(lastFrost, -56)); // 8 weeks before
    assert.equal(schedule.startIndoors?.end, addDays(lastFrost, -42)); // 6 weeks before
    assert.equal(schedule.transplant?.start, addDays(lastFrost, 7)); // 1 week after
    assert.equal(schedule.hardenOff?.start, addDays(schedule.transplant!.start, -7));
    assert.equal(schedule.directSow, null);
  });

  it("normalizes ZIP input cleanly", () => {
    assert.equal(normalizeZipInput(" 02108 "), "02108");
    assert.equal(normalizeZipInput("10001-1234"), "10001-1234");
    assert.equal(normalizeZipInput("abc98101"), "abc98101");
  });
});

describe("Client-Side Exporters (.ics, CSV, Plain Text)", () => {
  it("generates RFC 5545 valid .ics calendar with CRLF line endings and VEVENTs", () => {
    const schedules = calculateAllCropSchedules("2027-04-08", [
      CROP_BY_ID["tomatoes"],
      CROP_BY_ID["carrots"],
    ]);
    const ics = generateIcsCalendar(schedules, {
      zip: "10001",
      zone: "7b",
      lastFrostIso: "2027-04-08",
    });

    assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
    assert.ok(ics.includes("VERSION:2.0\r\n"));
    assert.ok(ics.includes("PRODID:-//FrostByZip//2027 Seed Starting Schedule//EN\r\n"));
    assert.ok(ics.includes("SUMMARY:Start Tomatoes Seeds Indoors"));
    assert.ok(ics.includes("SUMMARY:Transplant Tomatoes Outdoors"));
    assert.ok(ics.includes("SUMMARY:Direct Sow Carrots Seeds"));
    assert.ok(ics.includes("BEGIN:VALARM\r\n"));
    assert.ok(ics.trimEnd().endsWith("END:VCALENDAR"));

    const beginCount = (ics.match(/BEGIN:VEVENT/g) || []).length;
    const endCount = (ics.match(/END:VEVENT/g) || []).length;
    assert.equal(beginCount, endCount);
    assert.ok(beginCount >= 5, `Expected >= 5 VEVENTs, got ${beginCount}`);
  });

  it("generates valid CSV and plain-text schedules", () => {
    const schedules = calculateAllCropSchedules("2027-04-08", [CROP_BY_ID["tomatoes"]]);
    const csv = generateCsvSchedule(schedules, {
      zip: "10001",
      zone: "7b",
      lastFrostIso: "2027-04-08",
    });
    assert.ok(csv.startsWith("Crop,Category,Frost Tolerance,"));
    assert.ok(csv.includes("Tomatoes,warm-season,Very Tender,"));

    const txt = generatePlainTextSchedule(schedules, {
      zip: "10001",
      zone: "7b",
      lastFrostIso: "2027-04-08",
    });
    assert.ok(txt.includes("Tomatoes (Very Tender)"));
    assert.ok(txt.includes("ZIP 10001"));
  });
});

describe("Raised Bed Soil Calculator Math", () => {
  it("computes standard 4x8x12in bed accurately (32 cu ft, 1.19 cu yd, 22 x 1.5cf, 16 x 2cf)", () => {
    const calc = calculateRaisedBedSoil({
      lengthFt: 8,
      widthFt: 4,
      depthIn: 12,
      bedCount: 1,
      ratios: SOIL_MIX_PRESETS.veggie.ratios,
    });
    assert.equal(calc.cubicFeet, 32);
    assert.ok(Math.abs(calc.cubicYards - 32 / 27) < 0.0001);
    assert.equal(calc.bags15CuFt, 22);
    assert.equal(calc.bags20CuFt, 16);
    assert.equal(calc.isValidRatio, true);
    assert.equal(calc.components.length, 3);
    assert.equal(
      calc.components.reduce((acc, c) => acc + c.pct, 0),
      100
    );
  });

  it("normalizes non-100 custom ratios gracefully", () => {
    const calc = calculateRaisedBedSoil({
      lengthFt: 4,
      widthFt: 4,
      depthIn: 12,
      bedCount: 2,
      ratios: { topsoilPct: 10, compostPct: 10, aerationPct: 0 },
    });
    assert.equal(calc.cubicFeet, 32);
    assert.equal(calc.isValidRatio, false);
    assert.equal(calc.components[0].pct, 50);
    assert.equal(calc.components[1].pct, 50);
  });
});
