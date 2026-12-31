import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { getNoaaDates, lookupZipFrostData, normalDateIso } from "../src/lib/frost-data";
import { noaaSource, type NoaaMatch, type NoaaStation } from "../src/lib/noaa";
import { DEFAULT_PLAN, restorePlan } from "../src/lib/planner-state";
import { calculateAllCropSchedules } from "../src/lib/crops";
import { generateCsvSchedule, generateIcsCalendar, generatePlainTextSchedule } from "../src/lib/exporters";

const read = (name: string) => JSON.parse(fs.readFileSync(`public/data/noaa/${name}.json`, "utf8"));
const stations = read("stations") as Record<string, NoaaStation>;
const matches = Object.assign({}, ...Array.from({length:10}, (_,i) => read(String(i)))) as Record<string, NoaaMatch>;
const meta = read("meta");
const match = (zip: string): NoaaMatch => ({...matches[zip], station: stations[matches[zip].stationId!]});

test("NOAA source values independently verified against official NYC and Seattle summaries", () => {
  assert.deepEqual(stations.USW00094728.spring, ["04-09", "03-30", "03-14"]);
  assert.deepEqual(stations.USW00094728.fall, ["11-06", "11-20", "12-06"]);
  assert.deepEqual(stations.USW00024233.spring, ["03-23", "03-02", "02-05"]);
  assert.equal(stations.USW00012839.status, "no-freeze-normal");
  assert.equal(stations.USW00022521.status, "no-freeze-normal");
  assert.equal(stations.USW00027502.status, "year-round-risk");
});

test("all static ZIPs are counted once and matched only to usable nearby station records", () => {
  const zoneCount = Array.from({length:10}, (_,i) => Object.keys(JSON.parse(fs.readFileSync(`public/data/zips/${i}.json`,"utf8"))).length).reduce((a,b)=>a+b,0);
  assert.equal(Object.keys(matches).length, zoneCount);
  assert.equal(meta.zipDenominator, zoneCount);
  assert.equal(Object.values(meta.zipCounts).reduce((a: number,b) => a+Number(b),0), zoneCount);
  for (const [zip, m] of Object.entries(matches)) {
    if (!m.stationId) { assert.ok(["no-coordinate", "no-valid-station-within-50km"].includes(m.status), zip); continue; }
    const s = stations[m.stationId];
    assert.equal(s.status, m.status, zip);
    assert.ok(m.distanceKm! >= 0 && m.distanceKm! <= 50, zip);
    const indices = s.status === "no-freeze-normal" ? [6,7] : [0,1,2,3,4,5];
    for (const i of indices) { assert.ok(["S","R","P"].includes(s.quality[i][1]), zip); assert.ok(Number(s.quality[i][2])>=10, zip); }
    if (s.status === "dates") {
      const spring = s.spring.map(d => normalDateIso(d, "spring"));
      const fall = s.fall.map(d => normalDateIso(d, "fall"));
      assert.ok(spring[0]>=spring[1] && spring[1]>=spring[2], `Spring direction ${s.id}`);
      assert.ok(fall[0]<=fall[1] && fall[1]<=fall[2], `Fall direction ${s.id}`);
    }
  }
});

test("representative geographic assignments are the nearest eligible station, independently recomputed", () => {
  const distance = (a: number,b: number,c: number,d: number) => {
    const rad = Math.PI/180;
    return 6371.0088*2*Math.asin(Math.min(1,Math.sqrt(Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2)));
  };
  for (const zip of ["10001","02108","60601","78701","98101","80202","33101","99501","96815","00901","99723","99901"]) {
    const m = matches[zip];
    const ranked = Object.values(stations).filter(s=>s.status!=="missing").map(s=>({id:s.id, km:distance(m.lat!,m.lon!,s.lat,s.lon)})).sort((a,b)=>a.km-b.km || a.id.localeCompare(b.id));
    assert.equal(m.stationId, ranked[0].id, zip);
    assert.ok(Math.abs(m.distanceKm!-ranked[0].km)<.006, zip);
  }
  for (const zip of ["96860", "96863"]) assert.equal(matches[zip].status, "no-coordinate");
});

test("no freeze normals, year-round freeze risk, missing coordinates and failed loads remain distinct", async () => {
  for (const zip of ["33101","96815","00901","99723"]) {
    const d = getNoaaDates(match(zip), "7b");
    assert.equal(d.lastSpringFrostIso, "");
    assert.equal(d.firstFallFrostIso, "");
    assert.deepEqual(calculateAllCropSchedules(d.lastSpringFrostIso), []);
  }
  assert.match(noaaSource(match("33101")), /No annual freeze occurrence/);
  assert.match(noaaSource(match("99723")), /Year-round freeze risk/);
  assert.match(noaaSource(matches["96860"]), /fallback.*coordinate/);
  const original = globalThis.fetch;
  globalThis.fetch = async url => { if(String(url).startsWith("/data/noaa/")) throw Error("offline"); return new Response(fs.readFileSync(`public${url}`,"utf8")); };
  try {
    const result = await lookupZipFrostData("10002");
    assert.equal(result.noaa?.status, "data-load-error");
    assert.match(noaaSource(result.noaa), /fallback.*retry lookup/);
  } finally { globalThis.fetch=original; }
});

test("station dates restore, export with provenance and preserve custom overrides", () => {
  const noaa = match("10001");
  const dates = getNoaaDates(noaa,"7b");
  assert.equal(dates.lastSpringFrostIso,"2027-03-30");
  const plan = {...DEFAULT_PLAN, noaa, lastFrostIso: dates.lastSpringFrostIso, isExample:false};
  assert.deepEqual(restorePlan(JSON.stringify(plan)),plan);
  const custom = {...plan,isCustom:true,lastFrostIso:"2027-05-01"};
  assert.deepEqual(restorePlan(JSON.stringify(custom)),custom);
  const context = {zip:"10001",zone:"7b",lastFrostIso:dates.lastSpringFrostIso,source:"noaa" as const,sourceDetail:noaaSource(noaa)};
  const schedules=calculateAllCropSchedules(dates.lastSpringFrostIso).slice(0,1);
  for (const exported of [generateCsvSchedule(schedules,context),generateIcsCalendar(schedules,context).replace(/\r\n /g,""),generatePlainTextSchedule(schedules,context)]) {
    assert.match(exported,/USW00094728/); assert.match(exported,/4.1 km/); assert.match(exported,/1991–2020/);
  }
  assert.equal(normalDateIso("12-30","spring",2027),"2026-12-30");
  assert.equal(normalDateIso("01-08","fall",2027),"2028-01-08");
  assert.equal(normalDateIso("02-29","spring",2027),"2027-02-28");
  assert.equal(normalDateIso("02-29","spring",2028),"2028-02-29");
});
