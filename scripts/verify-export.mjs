#!/usr/bin/env node
/**
 * Automated launch-readiness verification against the static Next.js export (`out/`).
 * Verifies:
 * 1. All 18 indexable canonical pages exist in `out/`.
 * 2. Every page has a unique <title> (50–60 chars), unique <meta name="description"> (120–155 chars),
 *    strictly ONE <h1>, self-referencing <link rel="canonical">, valid JSON-LD scripts, and OpenGraph tags.
 * 3. `out/robots.txt`, `out/sitemap.xml` (containing all 18 canonical URLs), `out/ads.txt`, `out/og-image.svg`.
 * 4. Sharded `out/data/zips/0.json`..`9.json` covering >= 35,000 US ZIPs + spot checks.
 * 5. Zero empty ad slots when NEXT_PUBLIC_ADSENSE_CLIENT is unset.
 */

import fs from "node:fs";
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://frostbyzip.com").replace(/\/+$/, "");

const EXPECTED_ROUTES = [
  "/",
  "/seed-starting-calculator",
  "/planting-calendar",
  "/raised-bed-soil-calculator",
  "/crops/tomatoes",
  "/crops/peppers",
  "/crops/lettuce",
  "/crops/cucumbers",
  "/crops/basil",
  "/crops/broccoli",
  "/crops/carrots",
  "/crops/zucchini",
  "/crops/beans",
  "/crops/peas",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
];

const SPOT_CHECKS = [
  { zip: "10001", expectedZone: "7b" },
  { zip: "60601", expectedZone: "6b" },
  { zip: "78701", expectedZone: "9a" },
  { zip: "98101", expectedZone: "9a" },
  { zip: "80202", expectedZone: "6a" },
  { zip: "33101", expectedZone: "11a" },
  { zip: "99501", expectedZone: "5a" },
];

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'");
}

function htmlPathForRoute(route) {
  if (route === "/") return path.join(OUT_DIR, "index.html");
  const clean = route.replace(/^\/+/, "");
  const direct = path.join(OUT_DIR, `${clean}.html`);
  if (fs.existsSync(direct)) return direct;
  const nested = path.join(OUT_DIR, clean, "index.html");
  return nested;
}

const errors = [];
const seenTitles = new Map();
const seenDescs = new Map();

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

console.log(`Verifying static export in ${OUT_DIR}...\n`);
assert(fs.existsSync(OUT_DIR), "out/ directory does not exist. Run npm run build first.");

// 1. Check all 18 pages
for (const route of EXPECTED_ROUTES) {
  const filePath = htmlPathForRoute(route);
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing exported HTML for route ${route} (checked ${filePath})`);
    continue;
  }

  const html = fs.readFileSync(filePath, "utf8");
  const expectedCanonical = route === "/" ? SITE_URL : `${SITE_URL}${route}`;

  // Title
  const titleMatch = /<title>([^<]+)<\/title>/i.exec(html);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : "";
  assert(title.length >= 50 && title.length <= 60, `${route}: <title> length ${title.length} outside 50–60 ("${title}")`);
  if (seenTitles.has(title)) {
    errors.push(`Duplicate <title> "${title}" on ${route} and ${seenTitles.get(title)}`);
  } else {
    seenTitles.set(title, route);
  }

  // Meta description
  const descMatch = /<meta[^>]+name="description"[^>]+content="([^"]+)"/i.exec(html) ||
    /<meta[^>]+content="([^"]+)"[^>]+name="description"/i.exec(html);
  const desc = descMatch ? decodeHtmlEntities(descMatch[1].trim()) : "";
  assert(desc.length >= 120 && desc.length <= 155, `${route}: meta description length ${desc.length} outside 120–155 ("${desc}")`);
  if (seenDescs.has(desc)) {
    errors.push(`Duplicate meta description on ${route} and ${seenDescs.get(desc)}`);
  } else {
    seenDescs.set(desc, route);
  }

  // Single <h1>
  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  assert(h1Matches.length === 1, `${route}: expected exactly 1 <h1>, found ${h1Matches.length}`);

  // Canonical
  const canonMatch = /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i.exec(html) ||
    /<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i.exec(html);
  const canonical = canonMatch ? canonMatch[1].trim() : "";
  assert(
    canonical === expectedCanonical,
    `${route}: canonical mismatch — expected "${expectedCanonical}", got "${canonical}"`
  );

  // OpenGraph
  assert(/property="og:title"/i.test(html), `${route}: missing og:title`);
  assert(/property="og:description"/i.test(html), `${route}: missing og:description`);
  assert(/property="og:image"/i.test(html), `${route}: missing og:image`);

  // JSON-LD validity
  const jsonLdMatches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert(jsonLdMatches.length >= 2, `${route}: expected >= 2 JSON-LD blocks, found ${jsonLdMatches.length}`);
  const types = [];
  for (const m of jsonLdMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (parsed["@type"]) types.push(parsed["@type"]);
    } catch (err) {
      errors.push(`${route}: invalid JSON-LD block: ${err.message}`);
    }
  }
  assert(types.includes("WebPage"), `${route}: missing WebPage JSON-LD`);
  assert(types.includes("BreadcrumbList"), `${route}: missing BreadcrumbList JSON-LD`);

  // Zero AdSense placeholder boxes when client unset
  if (!process.env.NEXT_PUBLIC_ADSENSE_CLIENT) {
    assert(!html.includes("adsbygoogle"), `${route}: adsbygoogle rendered despite unset NEXT_PUBLIC_ADSENSE_CLIENT`);
  }

  console.log(
    `  OK  ${route.padEnd(29)} | title=${String(title.length).padStart(2)}c | desc=${String(desc.length).padStart(3)}c | h1=1 | jsonld=[${types.join(",")}]`
  );
}

// 2. Check robots.txt, sitemap.xml, ads.txt, og-image.svg
const robotsPath = path.join(OUT_DIR, "robots.txt");
assert(fs.existsSync(robotsPath), "Missing out/robots.txt");
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, "utf8");
  assert(robots.includes("Allow: /"), "robots.txt missing Allow: /");
  assert(robots.includes(`${SITE_URL}/sitemap.xml`), "robots.txt missing Sitemap URL");
}

const sitemapPath = path.join(OUT_DIR, "sitemap.xml");
assert(fs.existsSync(sitemapPath), "Missing out/sitemap.xml");
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  for (const route of EXPECTED_ROUTES) {
    const loc = route === "/" ? SITE_URL : `${SITE_URL}${route}`;
    assert(sitemap.includes(`<loc>${loc}</loc>`), `sitemap.xml missing <loc>${loc}</loc>`);
  }
}

assert(fs.existsSync(path.join(OUT_DIR, "ads.txt")), "Missing out/ads.txt");
assert(fs.existsSync(path.join(OUT_DIR, "og-image.svg")), "Missing out/og-image.svg");
assert(fs.existsSync(path.join(OUT_DIR, "404.html")), "Missing out/404.html for Cloudflare Pages");
assert(fs.existsSync(path.join(OUT_DIR, "_headers")), "Missing out/_headers for Cloudflare Pages");

// 3. Verify sharded ZIP data in out/data/zips/0..9.json
let totalZips = 0;
const shards = {};
for (let i = 0; i <= 9; i++) {
  const shardPath = path.join(OUT_DIR, "data", "zips", `${i}.json`);
  assert(fs.existsSync(shardPath), `Missing out/data/zips/${i}.json`);
  if (fs.existsSync(shardPath)) {
    const data = JSON.parse(fs.readFileSync(shardPath, "utf8"));
    shards[String(i)] = data;
    totalZips += Object.keys(data).length;
  }
}
assert(totalZips >= 35000, `Expected >= 35,000 ZIPs in out/data/zips, found ${totalZips}`);

for (const check of SPOT_CHECKS) {
  const shard = shards[check.zip[0]] || {};
  const actual = shard[check.zip];
  assert(
    actual === check.expectedZone,
    `ZIP ${check.zip} spot-check mismatch: expected ${check.expectedZone}, got ${actual}`
  );
}

// NOAA assets must be part of the static export and match the audited source tree.
for (const name of [...Array.from({length:10}, (_,i)=>`${i}.json`), "stations.json", "meta.json", "source-fields.csv"]) {
  const exported = path.join(OUT_DIR, "data/noaa", name);
  const source = path.join(ROOT, "public/data/noaa", name);
  assert(fs.existsSync(exported), `Missing NOAA static asset ${name}`);
  if (fs.existsSync(exported)) assert(fs.readFileSync(exported).equals(fs.readFileSync(source)), `Stale NOAA asset ${name}`);
}
const noaaMetaPath = path.join(OUT_DIR, "data/noaa/meta.json");
if (fs.existsSync(noaaMetaPath)) {
  const meta = JSON.parse(fs.readFileSync(noaaMetaPath,"utf8"));
  assert(meta.zipDenominator === totalZips, "NOAA coverage denominator differs from ZIP dataset");
  assert(Object.values(meta.zipCounts).reduce((a,b)=>a+b,0) === totalZips, "NOAA coverage counts do not sum to denominator");
  console.log(`NOAA paired dates: ${meta.zipCounts.dates}/${meta.zipDenominator}; no-freeze normals: ${meta.zipCounts["no-freeze-normal"]}; year-round risk: ${meta.zipCounts["year-round-risk"]}.`);
}
console.log(`\nVerified ${EXPECTED_ROUTES.length} HTML pages, robots.txt, sitemap.xml, ads.txt, og-image.svg, and ${totalZips.toLocaleString()} US ZIP codes across 10 shards, plus NOAA static assets.`);

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("\nALL EXPORT VERIFICATION CHECKS PASSED!");
