#!/usr/bin/env node
/**
 * Build sharded US ZIP-to-USDA-2023-Zone JSON files (`public/data/zips/0.json`..`9.json`).
 *
 * Data Source Citation:
 * - Upstream dataset: 2023 USDA Plant Hardiness Zone Map (PHZM), produced by the
 *   PRISM Climate Group at Oregon State University for the USDA Agricultural Research Service
 *   (https://prism.oregonstate.edu/projects/plant_hardiness_zones.php, released Nov 2023).
 * - Public bulk CSV mirror: https://phzmapi.org/all.csv (maintained via waldoj/frostline,
 *   https://github.com/waldoj/frostline), containing US 5-digit ZIP codes mapped to
 *   2023 USDA hardiness zones across all 50 states, DC, and US territories.
 *
 * Usage:
 *   node scripts/build-zip-data.mjs
 *   node scripts/build-zip-data.mjs --local /path/to/all.csv
 */

import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.join(ROOT, "public", "data", "zips");
const SOURCE_URL = "https://phzmapi.org/all.csv";

const ZIP_RE = /^\d{5}$/;
const ZONE_RE = /^(?:[1-9]|1[0-3])[ab]$/;

const SPOT_CHECKS = [
  { zip: "10001", label: "New York, NY" },
  { zip: "60601", label: "Chicago, IL" },
  { zip: "78701", label: "Austin, TX" },
  { zip: "98101", label: "Seattle, WA" },
  { zip: "80202", label: "Denver, CO" },
  { zip: "33101", label: "Miami, FL" },
  { zip: "99501", label: "Anchorage, AK" },
];

async function loadCsvText() {
  const localFlagIdx = process.argv.indexOf("--local");
  if (localFlagIdx !== -1 && process.argv[localFlagIdx + 1]) {
    const localPath = path.resolve(process.argv[localFlagIdx + 1]);
    console.log(`Reading local CSV: ${localPath}`);
    return fs.readFileSync(localPath, "utf8");
  }

  console.log(`Fetching 2023 USDA PHZM ZIP dataset from ${SOURCE_URL} ...`);
  const res = await fetch(SOURCE_URL, {
    headers: { "User-Agent": "FrostByZip-DataBuilder/1.0 (+https://frostbyzip.com)" },
  });
  if (!res.ok) {
    throw new Error(`Failed to download ${SOURCE_URL}: HTTP ${res.status} ${res.statusText}`);
  }
  return await res.text();
}

async function main() {
  const csvText = await loadCsvText();
  const lines = csvText.split(/\r?\n/);

  /** @type {Array<Record<string, string>>} */
  const shards = Array.from({ length: 10 }, () => ({}));
  let totalValid = 0;
  let skipped = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || i === 0 && line.toLowerCase().startsWith("zipcode,")) {
      continue;
    }

    const parts = line.split(",");
    if (parts.length < 2) {
      skipped++;
      continue;
    }

    const zip = parts[0].trim().padStart(5, "0");
    const zone = parts[1].trim().toLowerCase();

    if (!ZIP_RE.test(zip) || !ZONE_RE.test(zone)) {
      skipped++;
      continue;
    }

    const shardIdx = Number(zip[0]);
    if (!(zip in shards[shardIdx])) {
      totalValid++;
    }
    shards[shardIdx][zip] = zone;
  }

  if (totalValid < 35000) {
    throw new Error(`Expected >= 35,000 US ZIP codes, got only ${totalValid}`);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const shardStats = [];
  for (let i = 0; i < 10; i++) {
    const sorted = Object.fromEntries(
      Object.entries(shards[i]).sort(([a], [b]) => a.localeCompare(b))
    );
    const outPath = path.join(OUTPUT_DIR, `${i}.json`);
    const json = JSON.stringify(sorted);
    fs.writeFileSync(outPath, json, "utf8");
    const sizeKb = (Buffer.byteLength(json, "utf8") / 1024).toFixed(1);
    const count = Object.keys(sorted).length;
    shardStats.push({ shard: i, count, sizeKb: Number(sizeKb) });
    console.log(`  Wrote public/data/zips/${i}.json — ${count} ZIPs (${sizeKb} KB)`);
  }

  console.log(`\nTotal valid US ZIP codes: ${totalValid.toLocaleString()} (skipped: ${skipped})`);
  console.log("\nSpot-check verification:");
  for (const check of SPOT_CHECKS) {
    const zone = shards[Number(check.zip[0])][check.zip];
    if (!zone) {
      throw new Error(`Spot-check ZIP ${check.zip} (${check.label}) missing from dataset!`);
    }
    console.log(`  ${check.zip} (${check.label}): Zone ${zone}`);
  }

  const metaPath = path.join(OUTPUT_DIR, "meta.json");
  fs.writeFileSync(
    metaPath,
    JSON.stringify(
      {
        dataset: "2023 USDA Plant Hardiness Zone Map (PRISM / Oregon State University)",
        sourceUrl: SOURCE_URL,
        sourceType: "Community derivative, not the official USDA map",
        sourceVintage: "2023 (upstream declaration)",
        generatedAt: new Date().toISOString(),
        sourceCsvSha256: createHash("sha256").update(csvText).digest("hex"),
        frostDates: "Editorial zone-level rough estimates; no NOAA station normals or probabilities.",
        postalValidation: "No authoritative postal validity or ZIP type classification.",
        totalZips: totalValid,
        shards: shardStats,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );
  console.log(`\nWrote metadata summary to public/data/zips/meta.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
