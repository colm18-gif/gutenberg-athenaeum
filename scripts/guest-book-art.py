"""Makes the pictures the visitors' book is dressed in (styles.css, `.vb-*`), into assets/guest-book. Run by hand; needs numpy and Pillow.
The paper is the bare paper of the First Folio, above and below To the Reader (assets/folio/reader.jpg, public domain); the leather
is Poly Haven's red leather (CC0), dyed darker and lit from its own normal map; the goose quill and the ink bottle are worked out here."""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(1623)
OUT = 'assets/guest-book/'
def load(f): return np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255
def save(a, name, **k): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(OUT + name, **k)
def soft(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
def noise(h, w, cell):
    im = Image.fromarray(rng.random((max(2, h // cell + 2), max(2, w // cell + 2))).astype(np.float32))
    return np.asarray(im.resize((w, h), Image.BICUBIC))

# Paper: the two bare parts of the leaf, joined in a long fade, its unevenness kept but its broad lighting evened.
r = load('assets/folio/reader.jpg')
top, low = r[196:540, 175:905], r[1186:1530, 175:905]
over = 110; f = np.linspace(0, 1, over)[:, None, None]
p = np.concatenate([top[:-over], top[-over:] * (1 - f) + (low[:over] + top[-over:].mean((0, 1)) - low[:over].mean((0, 1))) * f, low[over:] + top[-over:].mean((0, 1)) - low[:over].mean((0, 1))])
p = p - soft(p, 90) * .8 + p.mean((0, 1)) * .8
g = p.mean((0, 1)); p = (p - g) * .85 + np.array([.875, .805, .665])
h, w = p.shape[:2]
stain = np.clip((noise(h, w, 170) * .6 + noise(h, w, 60) * .4 - .58) * 3, 0, 1)[..., None]
p *= 1 - stain * np.array([.05, .085, .16])
save(p, 'paper.jpg', quality=80)

# Leather: tileable, as the original is.
d = load('assets/polyhaven/materials/leather_red_02/diffuse.jpg'); n = load('assets/polyhaven/materials/leather_red_02/normal.jpg') * 2 - 1
lum = d.mean(-1); lum = lum / lum.mean()
light = np.clip(n[..., 0] * -.55 + n[..., 1] * .6 + n[..., 2] * .58, 0, 2); light /= light.mean()
v = (lum ** 1.1 * light ** 2.2)[..., None]
a = v * np.array([.235, .078, .058]) + np.clip(v - 1.12, 0, 1) * np.array([.3, .2, .16])
save(np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)) / 255., 'leather.jpg', quality=78)

# The quill: a goose's flight feather, its barbs drawn one by one, stripped at the foot and cut to a nib.
S = 4; W, H = 250, 420
q = Image.new('RGBA', (W * S, H * S), (150, 132, 104, 0)); D = ImageDraw.Draw(q)
def spine(t):  # 0 at the nib, 1 at the tip
    x = 24 + 150 * t + 26 * math.sin(math.pi * t) * -1 + 14 * t ** 3; y = 408 - 394 * t
    return x, y
def head(t): (x0, y0), (x1, y1) = spine(t - .004), spine(t + .004); return math.atan2(y1 - y0, x1 - x0)
for side, most in ((-1, 46), (1, 84)):
    N = 2600; gap = 0; lean = 0; tone = 0
    for i in range(N):
        t = .30 + .695 * i / N
        if rng.random() < .012: lean = rng.normal(0, .11); gap = rng.normal(0, 2.2)      # where the vane has parted
        lean *= .992; gap *= .985; tone = tone * .93 + rng.normal(0, 2.6)
        u = (t - .30) / .695
        L = most * min(1, (u / .13) ** .7) * (min(1, ((1 - u) / .42)) ** .62) * (1 + rng.normal(0, .018)) + gap
        if u < .1: L *= .75 + rng.random() * .4
        if L < 1: continue
        x, y = spine(t); a = head(t) + side * (.66 - .28 * u + lean); pts = []
        for k in range(9):
            s = k / 8; b = a - side * .42 * s * s; pts.append((x * S, y * S)); x += math.cos(b) * L / 8; y += math.sin(b) * L / 8
        base = (222, 212, 192) if side > 0 else (204, 192, 170)
        for k in range(8):
            s = k / 8; e = tone - 34 * (1 - s) ** 5 - 20 * s ** 3 - (46 * max(0, u - .62) / .38) + rng.normal(0, 5)
            c = tuple(int(max(0, min(255, b + e * m))) for b, m in zip(base, (1, 1.04, 1.12)))
            D.line([pts[k], pts[k + 1]], fill=c + (int(238 if s < .8 else 170),), width=2 if s > .5 else 3)
for i in range(70):  # the down left at the foot of the vane
    t = .285 + rng.random() * .05; x, y = spine(t); a = head(t) + (1 if rng.random() < .5 else -1) * (1 + rng.random() * .9); L = 6 + rng.random() * 10; pts = []
    for k in range(7): pts.append((x * S, y * S)); a += rng.normal(0, .28); x += math.cos(a) * L / 6; y += math.sin(a) * L / 6
    D.line(pts, fill=(214, 204, 186, 120), width=2)
for k in range(1400):  # the shaft: horn at the foot, white towards the tip, lit from the left
    t = .035 + .955 * k / 1400; x, y = spine(t); w2 = (3 if t < .3 else 2.7 * (1 - (t - .3) / .7) ** .8 + .3)
    if t < .3: w2 *= .86 + .14 * min(1, t / .1)
    for j in range(-6, 7):
        s = j / 6; l = 1 - .42 * max(0, s) ** 1.5 - .2 * max(0, -s) ** 3 + (.13 if -.5 < s < -.15 else 0)
        m = min(1, max(0, (t - .22) / .2)); c = [(196 * (1 - m) + 232 * m) * l, (164 * (1 - m) + 220 * m) * l, (110 * (1 - m) + 196 * m) * l]
        if t < .1: i = min(1, (.1 - t) / .035); c = [v0 * (1 - i) + z * i for v0, z in zip(c, (30, 24, 24))]
        X, Y = (x + s * w2) * S, (y + s * w2 * .38) * S; D.ellipse([X - 1.7, Y - 1.7, X + 1.7, Y + 1.7], fill=tuple(int(min(255, z)) for z in c) + (255,))
x, y = spine(.038); tx, ty = spine(0)
D.polygon([((x - 3) * S, (y - 1) * S), ((x + 3.2) * S, (y + 1) * S), ((tx + .7) * S, ty * S), ((tx - .5) * S, ty * S)], fill=(28, 22, 22, 255))
q = q.resize((W, H), Image.LANCZOS); q.save(OUT + 'quill.webp', quality=86, method=6)

# The bottle: a salt-glazed stoneware ink, turned, seen a little from above.
S = 3; W, H = 96 * S, 104 * S; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); Y /= S; X = X / S - 48
prof = np.array([(8, 13), (11, 15.5), (15, 15.5), (18, 12), (27, 12), (33, 20), (40, 34), (47, 39), (60, 40), (88, 40), (94, 39), (97, 36)], np.float32)
yy = Y - np.sqrt(np.clip(1 - (X / 41) ** 2, 0, 1)) * 5 + 2.5
R = np.interp(yy, prof[:, 0], prof[:, 1], left=0, right=0)
k = np.array([1, 2, 3, 2, 1]) / 9; rows = np.linspace(0, 104, 1041); rr = np.convolve(np.interp(rows, prof[:, 0], prof[:, 1]), np.ones(25) / 25, 'same')
R = np.where(R > 0, np.interp(yy, rows, rr), 0); slope = np.interp(yy, rows, np.gradient(rr, .1))
s = np.clip(X / np.maximum(R, .01), -1, 1); nz = np.sqrt(1 - s * s); ny = -slope; ln = np.sqrt(1 + ny * ny)
dif = np.clip((-.55 * s + .62 * nz + .55 * -ny) / ln, 0, 1); spec = np.clip((-.42 * s + .86 * nz - .3 * ny) / ln, 0, 1) ** 38
spot = noise(H, W, 5) * .5 + noise(H, W, 11) * .5; dip = np.clip((49 + 3 * np.sin(X * .11) - yy) / 3, 0, 1)
col = np.array([.60, .47, .31])[None, None] * (1 - dip[..., None]) + np.array([.36, .20, .10])[None, None] * dip[..., None]
col = col * (.72 + .5 * spot[..., None]) * (.16 + .95 * dif[..., None]) + spec[..., None] * .32
al = np.clip((R - np.abs(X)) * S, 0, 1) * (R > 0)
mouth = (X / 13.4) ** 2 + ((Y - 9.2) / 3.6) ** 2; lip = mouth < 1; hole = (X / 9.6) ** 2 + ((Y - 9.4) / 2.4) ** 2 < 1
col[lip] = np.array([.40, .25, .14]); col[hole] = np.array([.035, .03, .04]); al[lip] = 1
im = Image.fromarray((np.clip(np.dstack([col, al]), 0, 1) * 255).astype(np.uint8), 'RGBA').resize((192, 208), Image.LANCZOS); im.save(OUT + 'ink.webp', quality=86, method=6)
