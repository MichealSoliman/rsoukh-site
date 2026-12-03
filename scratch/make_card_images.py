"""Builds the home-page project card images (img/projects/card-<id>.webp)
from each project's real renders. Run from the repo root:
    python scratch/make_card_images.py
"""
from PIL import Image, ImageOps

SOURCES = {
    'elite': 'img/رسوخ ايليت/1-6.webp',
    'residence': 'img/residence/brochure/render-p01-1.webp',
    'riwaq': 'img/riwaq/brochure/render-p01-1.webp',
    'darwazah262': 'img/262/WhatsApp Image 2026-11-29 at 2.11.13 PM (2).webp',
    '269': 'img/269/WhatsApp Image 2026-11-29 at 2.12.33 PM (1).webp',
    '235': 'img/235/brochure/render-p01-1.webp',
    '247': 'img/247/WhatsApp Image 2026-11-29 at 2.01.27 PM (2).webp',
    '248': 'img/248/WhatsApp Image 2026-11-29 at 2.03.17 PM.webp',
    '251': 'img/251/WhatsApp Image 2026-11-29 at 2.04.28 PM (1).webp',
    '257': 'img/257/WhatsApp Image 2026-11-29 at 2.05.28 PM (1).webp',
    '258': 'img/258/1-3.webp',
    '259': 'img/259/brochure/render-p01-1.webp',
    '261': 'img/261/brochure/render-p01-1.webp',
}

# Where to centre the 4:3 crop (default: middle, slightly low)
CENTERING = {
    'riwaq': (0.3, 0.5),   # building on the left, logo on the right
    '235': (0.5, 0.8),     # skip the title band at the top of the cover
}

# Cards are landscape: crop every image to 4:3, 1200px wide.
# Pass project ids on the command line to rebuild only those cards.
import sys
W, H = 1200, 900
only = set(sys.argv[1:])
for pid, src in SOURCES.items():
    if only and pid not in only:
        continue
    im = Image.open(src).convert('RGB')
    im = ImageOps.fit(im, (W, H), method=Image.LANCZOS, centering=CENTERING.get(pid, (0.5, 0.55)))
    out = f'img/projects/card-{pid}.webp'
    im.save(out, 'WEBP', quality=82, method=5)
    print('saved', out)
