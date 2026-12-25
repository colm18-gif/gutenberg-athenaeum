# Which printed edition each illustrated cover (covers/books/<number>.jpg) is of: suggested by a curator of rare books,
# December 2026. The covers came from the Open Library in September 2026 without a note of where each was from, so each is
# matched again by eye (a fingerprint of the picture) against the covers the Open Library holds for that book, and the
# edition its record gives is printed as a line of JSON. Run by the Cover sources workflow; what is certain is kept in
# data/cover-editions.js, by hand. It commits nothing.
import glob, html, io, json, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
UA = {'User-Agent': 'LibraryAfterDark/1.0 (https://libraryafterdark.space; cover sources)'}
def get(url, tries=4):
    for n in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
        except Exception: pass
        time.sleep(3 * (n + 1))
    return None
def data(url):
    body = get(url)
    try: return json.loads(body) if body else {}
    except ValueError: return {}
# The picture small and in colour: the same scan at another size or compression is within a few points of itself.
def fingerprint(body):
    im = Image.open(io.BytesIO(body)).convert('RGB')
    return im.width / im.height, list(im.resize((16, 24), Image.LANCZOS).tobytes())
def distance(a, b):
    if abs(a[0] - b[0]) > .04: return 999
    return sum(abs(x - y) for x, y in zip(a[1], b[1])) / len(a[1])
def cover(cid):
    try: return cid, fingerprint(get(f'https://covers.openlibrary.org/b/id/{cid}-M.jpg', 3))
    except Exception: return cid, None
def nearest(mine, ids, pool):
    best = (999, None)
    for i in range(0, len(ids), 40):
        for cid, print_ in pool.map(cover, ids[i:i + 40]):
            if print_ and distance(mine, print_) < best[0]: best = (distance(mine, print_), cid)
        if best[0] < 3: break
    return best
def book(path):
    number = os.path.basename(path)[:-4]
    page = glob.glob(f'book/{number}-*.html')
    if not page: return {'id': number, 'skip': 'not in the catalogue'}
    source = open(page[0], encoding='utf-8').read()
    ld = re.search(r'<h1[^>]*>(.*?)</h1>', source, re.S); by = re.search(r'"author":\s*\{[^}]*"name":\s*"([^"]+)"', source)
    clean = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s)).strip()
    title, author = clean(ld.group(1)), clean(by.group(1)) if by else ''
    mine = fingerprint(open(path, 'rb').read()); tried = set(); best = (999, None); works = []
    with ThreadPoolExecutor(6) as pool:
        for q in [{'title': title, 'author': author}, {'q': f'{title} {author}'}, {'title': title}]:
            docs = data('https://openlibrary.org/search.json?' + urllib.parse.urlencode({**q, 'fields': 'key,title,author_name,cover_i', 'limit': 20})).get('docs', [])
            works += [d['key'] for d in docs if d['key'] not in works]
            ids = [d['cover_i'] for d in docs if d.get('cover_i') and d['cover_i'] not in tried]; tried |= set(ids)
            best = min(best, nearest(mine, ids, pool), key=lambda b: b[0])
            if best[0] < 3: break
        editions = []
        for work in works[:4]:
            offset = 0
            while offset < 4000:
                got = data(f'https://openlibrary.org{work}/editions.json?limit=1000&offset={offset}').get('entries', [])
                editions += got; offset += 1000
                if len(got) < 1000: break
            if best[0] >= 3:
                ids = [c for e in editions for c in e.get('covers') or [] if c and c > 0 and c not in tried][:1500]; tried |= set(ids)
                best = min(best, nearest(mine, ids, pool), key=lambda b: b[0])
            if any(best[1] in (e.get('covers') or []) for e in editions): break
    # A cover found on no edition of those works: the search index says which edition gave the work its cover.
    if best[1] and best[0] < 3 and not any(best[1] in (e.get('covers') or []) for e in editions):
        for d in data(f'https://openlibrary.org/search.json?q=cover_i:{best[1]}&fields=key,cover_i,cover_edition_key').get('docs', []):
            if d.get('cover_edition_key'):
                e = data(f"https://openlibrary.org/books/{d['cover_edition_key']}.json"); e['covers'] = [best[1]]; e['seed'] = True; editions.append(e)
    out = {'id': number, 'title': title, 'author': author, 'distance': round(best[0], 2), 'cover': best[1]}
    out['editions'] = [{'key': e.get('key'), 'title': e.get('title'), 'publishers': e.get('publishers'), 'date': e.get('publish_date'), 'by': e.get('by_statement'),
        'format': e.get('physical_format'), 'ia': e.get('ocaid'), 'index': e.get('seed')} for e in editions if best[1] in (e.get('covers') or [])][:4]
    return out
paths = sorted(glob.glob('covers/books/*.jpg'))
only = set(sys.argv[1:])
# With no numbers given, only the covers data/cover-editions.js does not name yet.
try: known = set(re.findall(r'^\s*(\d+):', open('data/cover-editions.js', encoding='utf-8').read(), re.M))
except OSError: known = set()
if not only: paths = [p for p in paths if os.path.basename(p)[:-4] not in known]
if only: paths = [p for p in paths if os.path.basename(p)[:-4] in only]
def safe(p):
    try: return book(p)
    except Exception as e: return {'id': p, 'error': str(e)}
with ThreadPoolExecutor(6) as books:
    for line in books.map(safe, paths): print('COVER ' + json.dumps(line, ensure_ascii=False), flush=True)
