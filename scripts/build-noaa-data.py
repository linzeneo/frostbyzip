"""Build static NOAA 1991–2020 freeze normals and geographic ZIP matches.

Python 3 standard library only. Run download-noaa.py first; inputs are cached.
"""
import collections, csv, datetime, hashlib, io, json, math, pathlib, tarfile, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
CACHE = ROOT / '.cache/noaa'
OUT = ROOT / 'public/data/noaa'
BASE = 'https://noaa-normals-pds.s3.amazonaws.com/normals-annualseasonal/1991-2020/'
MAX_KM = 50
FIELDS = [f'ANN-TMIN-{kind}-T32FP{p}' for kind in ('PRBLST', 'PRBFST') for p in (10, 50, 90)] + ['ANN-TMIN-PRBOCC-LSTH032', 'ANN-TMIN-PRBGSL-T32FP50']

def date_value(raw):
    try:
        # NOAA by-station dates are month/day, never ordinal day numbers.
        d = datetime.datetime.strptime('2000/' + raw.strip(), '%Y/%m/%d')
        return d.strftime('%m-%d')
    except ValueError:
        return None

def classify(row):
    dates = [date_value(row.get(f, '')) for f in FIELDS[:6]]
    flags = [row.get('meas_flag_' + f, '').strip() for f in FIELDS[:6]]
    def usable(fields):
        return all(row.get('comp_flag_'+f, '').strip() in ('S', 'R', 'P') and int(row.get('years_'+f, '0').strip() or 0) >= 10 for f in fields)
    if 'V' in flags:
        return 'year-round-risk' if usable(FIELDS[:6]) else 'missing'
    if all(dates) and not any(f in ('M', 'Y', 'Z', 'W') for f in flags) and usable(FIELDS[:6]):
        return 'dates'
    # Missing dates alone do not establish an absence of freezing.
    if row.get(FIELDS[6], '').strip() in ('0.0', '0', '0.00') and row.get('meas_flag_' + FIELDS[6], '').strip() == '' and row.get(FIELDS[7], '').strip() in ('365.0', '365') and usable(FIELDS[6:]):
        return 'no-freeze-normal'
    return 'missing'

def distance(a, b, c, d):
    lat1, lat2 = math.radians(a), math.radians(c)
    h = math.sin((lat2-lat1)/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin(math.radians(d-b)/2)**2
    return 6371.0088 * 2 * math.asin(min(1, math.sqrt(h)))

def dump(name, data):
    (OUT / name).write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n')

def main():
    stations, rows = {}, []
    with tarfile.open(CACHE / 'annualseasonal.tar.gz', 'r:gz') as archive:
        for member in archive:
            if not member.isfile() or not member.name.endswith('.csv'): continue
            row = next(csv.DictReader(io.TextIOWrapper(archive.extractfile(member))))
            if not any(f in row for f in FIELDS): continue
            row = {k: (v or '').strip() for k, v in row.items()}
            station_id = row['STATION']
            status = classify(row)
            stations[station_id] = dict(id=station_id, name=row['NAME'], lat=float(row['LATITUDE']), lon=float(row['LONGITUDE']), elevationM=float(row['ELEVATION']), status=status,
                spring=[date_value(row.get(f, '')) for f in FIELDS[:3]], fall=[date_value(row.get(f, '')) for f in FIELDS[3:6]],
                occurrence=row.get(FIELDS[6], ''), season=row.get(FIELDS[7], ''),
                quality=[[row.get('meas_flag_'+f, ''), row.get('comp_flag_'+f, ''), row.get('years_'+f, '')] for f in FIELDS])
            rows.append({k: row.get(k, '') for k in ['STATION', 'LATITUDE', 'LONGITUDE', 'ELEVATION', 'NAME'] + [x for f in FIELDS for x in (f, 'meas_flag_'+f, 'comp_flag_'+f, 'years_'+f)]})
    OUT.mkdir(parents=True, exist_ok=True)
    # Source subset is preserved independently of the normalized browser payload.
    with (OUT / 'source-fields.csv').open('w') as file:
        writer = csv.DictWriter(file, fieldnames=rows[0].keys()); writer.writeheader(); writer.writerows(rows)
    dump('stations.json', stations)
    zips = {}
    for i in range(10): zips.update(json.loads((ROOT / f'public/data/zips/{i}.json').read_text()))
    coords, ambiguous = {}, set()
    for country in ('US', 'PR'):
        with zipfile.ZipFile(CACHE / (country+'.zip')) as archive:
            for line in archive.read(country+'.txt').decode().splitlines():
                parts = line.split('\t')
                if len(parts) < 12 or parts[1] not in zips: continue
                # One centroid per postal code; reject ambiguous duplicate coordinates.
                point = (float(parts[9]), float(parts[10]))
                if parts[1] in coords and coords[parts[1]] != point: ambiguous.add(parts[1])
                coords[parts[1]] = point
    for zip_code in ambiguous: coords.pop(zip_code, None)
    buckets = collections.defaultdict(list)
    for station in stations.values():
        if station['status'] != 'missing': buckets[(math.floor(station['lat']), math.floor(station['lon']))].append(station)
    shards = [{} for _ in range(10)]
    counts = collections.Counter()
    for zip_code in sorted(zips):
        if zip_code not in coords:
            record = {'status': 'no-coordinate'}
        else:
            lat, lon = coords[zip_code]
            # Search all cells that could intersect the 50 km radius (including Alaska).
            lon_span = min(180, math.ceil(MAX_KM / (111 * max(.01, math.cos(math.radians(lat))))) + 1)
            candidates = []
            for x in range(math.floor(lat)-1, math.floor(lat)+2):
                for y in range(math.floor(lon)-lon_span, math.floor(lon)+lon_span+1):
                    for s in buckets[(x, (y+180)%360-180)]:
                        km = distance(lat, lon, s['lat'], s['lon'])
                        if km <= MAX_KM: candidates.append((km, s['id']))
            if candidates:
                km, sid = min(candidates)
                record = dict(status=stations[sid]['status'], stationId=sid, distanceKm=round(km, 2), lat=lat, lon=lon)
            else: record = dict(status='no-valid-station-within-50km', lat=lat, lon=lon)
        counts[record['status']] += 1
        shards[int(zip_code[0])][zip_code] = record
    for i, shard in enumerate(shards): dump(f'{i}.json', shard)
    meta = dict(period='1991-2020', thresholdF=32, probabilities=[10,50,90], maxDistanceKm=MAX_KM,
        zipDenominator=len(zips), coordinates=len(coords), ambiguousCoordinateZips=sorted(ambiguous), zipCounts=dict(counts), stationCounts=dict(collections.Counter(s['status'] for s in stations.values())),
        inputs=[dict(file=f, sha256=hashlib.sha256((CACHE/f).read_bytes()).hexdigest()) for f in ('annualseasonal.tar.gz','US.zip','PR.zip')],
        archive=BASE+'archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz',
        coordinatesSource='https://download.geonames.org/export/zip/ (US.zip and PR.zip; CC BY 4.0)',
        builtAt=datetime.datetime.now(datetime.timezone.utc).isoformat())
    dump('meta.json', meta)
    print(json.dumps(meta, indent=2))

if __name__ == '__main__': main()
