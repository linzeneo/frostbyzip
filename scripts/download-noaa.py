"""Download public NOAA NODD archive in verified byte ranges; no AWS account needed."""
import concurrent.futures, hashlib, pathlib, subprocess

BASE = 'https://noaa-normals-pds.s3.amazonaws.com/normals-annualseasonal/1991-2020/'
ARCHIVE = 'archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz'
CACHE = pathlib.Path('.cache/noaa')
SIZE = 54176270
CHUNK = 2 * 1024 * 1024

def part(i):
    start, end = i * CHUNK, min(SIZE, (i + 1) * CHUNK) - 1
    dest = CACHE / f'part-{i:03d}'
    if not dest.exists() or dest.stat().st_size != end - start + 1:
        subprocess.run(['curl', '-sS', '-L', '--fail', '--retry', '3', '--retry-all-errors', '--max-time', '180', '-r', f'{start}-{end}', BASE + ARCHIVE, '-o', str(dest)], check=True)
    if dest.stat().st_size != end - start + 1:
        raise ValueError(f'Unexpected size for {dest}')
    print(f'Range {i} complete', flush=True)
    return dest

if __name__ == '__main__':
    CACHE.mkdir(parents=True, exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        parts = list(pool.map(part, range((SIZE + CHUNK - 1) // CHUNK)))
    with (CACHE / 'annualseasonal.tar.gz').open('wb') as out:
        for p in parts:
            out.write(p.read_bytes())
    digest = hashlib.sha256((CACHE / 'annualseasonal.tar.gz').read_bytes()).hexdigest()
    if digest != '0fdb814203150780d4ee0c5d53c7844a237a21881101fb7d922b0aa3a1fd190f':
        raise ValueError('NOAA archive digest changed; inspect upstream version before rebuilding')
    print('Complete NOAA archive:', SIZE)
    for country in ('US', 'PR'):
        dest = CACHE / (country + '.zip')
        if not dest.exists():
            subprocess.run(['curl', '-sS', '-L', '--fail', '--retry', '3', 'https://download.geonames.org/export/zip/' + country + '.zip', '-o', str(dest)], check=True)
