# FrostByZip V1.1

A static Next.js garden planner with NOAA NCEI 1991–2020 ≤32°F station freeze probabilities matched to ZIP coordinates, clearly labeled zone fallbacks, custom planning dates, 24 crops, ten crop guides, calendar/CSV/copy/print exports, and a raised-bed soil calculator. No backend or account is required.

## Local preview

```bash
npm install
npm run dev -- --hostname 127.0.0.1 --port 4321
```

`npm run build` generates `out/` and refreshes the 18-page sitemap and robots file using the same configured origin. Serve this directory with clean URL support for static preview; a server already serving `out/` needs a rebuild to reflect source edits.

## Data and limitations

- `public/data/zips/0.json`–`9.json` contain 40,283 community ZIP-to-zone records from [phzmapi.org](https://phzmapi.org/), a derivative of the 2023 USDA map. It is not the official USDA map or an authoritative postal-validity/type directory.
- All local ZIP-to-zone entries were compared with the upstream CSV in the V1.1 audit; see `public/data/zips/meta.json` for the source and content digest.
- USDA hardiness measures annual extreme winter minimum temperatures. It does not determine local frost dates.
- ZIPs use the nearest eligible NOAA station within 50 km of the GeoNames center, using great-circle distance, a deterministic station-ID tie break, at least ten years and S/R/P completeness (estimated E records excluded). Station ID, name, distance, elevation, completeness and years used are displayed. There is no terrain or ZIP elevation adjustment, so proximity does not establish representativeness.
- Main dates are the 50% probability values, not means. The probability table also includes P10/P90: spring is the chance of a **later** ≤32°F event; fall is the chance of an **earlier** event. Actual records and official station summary PDFs resolve ambiguous wording in the element definitions. Spring dates in Aug–Dec belong to the previous year; fall dates in Jan–Jul to the next year. Feb 29 anchors use Feb 28 in non-leap years, retaining original MM/DD in the table.
- Current exact coverage: **39,111 / 40,283** ZIPs have both spring/fall probability dates; **860 / 40,283** have a no-freeze normal; **194 / 40,283** have year-round freeze risk. Total matched **40,165 / 40,283**. There are **116** with no usable station within 50 km and **2** with conflicting GeoNames coordinates (96860, 96863). These 118 explicitly fall back to editorial zone estimates. Warm fallback zones have no invented dates.
- Missing dates (-9999/M/Y), year-round freeze risk (V), and no-freeze normals are distinct. A no-freeze normal requires unflagged zero annual ≤32°F occurrence plus a 365-day median freeze-free period; it does not guarantee future frost absence. Both no-freeze and year-round-risk states require an explicit custom anchor for crop schedules.
- NOAA normals are not forecasts and do not constitute NOAA endorsement. The displayed season length is the difference of the displayed dates, not NOAA’s independent growing-season-length percentile. The old V1 zone-date table is used only as a labeled fallback.
- Crop intervals are general editorial guidance. Local soil temperatures, extension guidance, weather, heat, rainfall and cultivar requirements take precedence.

Rebuild ZIP shards only when intentionally refreshing the community source:

```bash
npm run build:data
```

Reproduce the NOAA integration without keys, accounts or paid services (Python 3 and curl):

```bash
npm run build:noaa
npm test
npm run build
npm run verify:export
```

The downloader caches a 54,176,270-byte NOAA V1.0.1 archive plus GeoNames US/PR postal files in ignored `.cache/noaa/`. The builder uses Python’s standard library, validates date and quality fields, writes static matches for all existing ZIPs, and saves source SHA-256 hashes and exact coverage in `public/data/noaa/meta.json`. For an exact rerun, retain cached inputs and run `python3 scripts/build-noaa-data.py`; refreshing live GeoNames may change results. `public/data/noaa/source-fields.csv` preserves the selected official source fields/flags for audit. See [NOAA field definitions](https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/doc/Normals_ANN_Documentation_1991-2020.pdf), [NOAA NODD distribution](https://registry.opendata.aws/noaa-climate-normals/) and [GeoNames (CC BY 4.0)](https://download.geonames.org/export/zip/).

## State, analytics and privacy

`fbz_planner_v1_1` in localStorage remembers the ZIP, exact zone, custom planning date, example flag and selected crops across tool pages and restarts. Storage denial falls back to the in-memory plan. Initial `10001` is an explicitly labeled example, not detected location. Clear site storage to remove a saved plan.

GA4 and Clarity require all of an explicit production opt-in, configured IDs and accepted consent. Localhost/127.0.0.1 previews never load or send analytics. Event parameters are allowlisted; raw ZIP, prefixes, arbitrary labels and UTM values are discarded. Tool inputs and outputs are Clarity-masked. Preview tests must use local buffers or mocks and must not send live events.

## Configuration gaps

No production origin or analytics IDs were supplied for this task. `https://frostbyzip.com` and `hello@frostbyzip.com` are inherited defaults, not verified ownership or a confirmed launch destination. Set the confirmed origin before a future release. No push or deployment is part of V1.1 work.

- `NEXT_PUBLIC_SITE_URL`: canonical, JSON-LD, OpenGraph, sitemap and robots origin (inherited fallback above).
- `NEXT_PUBLIC_ENABLE_ANALYTICS=false`: safe default; explicit production opt-in required.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`: absent; GA4 inactive.
- `NEXT_PUBLIC_CLARITY_PROJECT_ID`: absent; Clarity inactive.
- `NEXT_PUBLIC_ADSENSE_CLIENT`: optional, absent; no ad slots.

## Validation

```bash
npm run lint
npm test
npm run build
npm run verify:export
```

See `reports/NOAA-INTEGRATION-REPORT.md` for source verification, coverage, representative and edge cases, tests, Microsoft Edge preview evidence and limitations; the earlier `reports/V1.1-REPORT.md` records the preceding baseline.
