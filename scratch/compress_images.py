"""Compress all site images in img/:
  * PNG/JPEG  -> WebP (max 2000px long side, q=80), references updated, original removed
  * big WebP  -> re-encoded in place (max 2000px, q=80) when that saves space
Run from repo root:  python scratch/compress_images.py
Originals remain in git history.
"""
import os, sys
from PIL import Image

MAX = 2000
Q = 80
TEXT_EXT = ('.html', '.js', '.json', '.css', '.py', '.md')
SKIP_DIRS = {'.git', 'node_modules', 'pdf'}

def walk(root, exts):
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            if f.lower().endswith(exts):
                yield os.path.join(d, f).replace('\\', '/')

def encode(src, dst):
    im = Image.open(src)
    im.load()
    has_alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    if has_alpha:
        im = im.convert('RGBA')
        if im.getextrema()[3][0] == 255:  # alpha fully opaque -> drop it
            im = im.convert('RGB')
    else:
        im = im.convert('RGB')
    im.thumbnail((MAX, MAX), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=Q, method=6)

renames = {}
before = after = 0

# 1) PNG / JPEG -> WebP
for src in sorted(walk('img', ('.png', '.jpg', '.jpeg'))):
    base = os.path.splitext(src)[0]
    dst = base + '.webp'
    if os.path.exists(dst):
        print('SKIP (target exists):', src.encode('ascii', 'replace').decode())
        continue
    b = os.path.getsize(src)
    encode(src, dst)
    a = os.path.getsize(dst)
    before += b; after += a
    renames[src] = dst
    os.remove(src)

# 2) re-encode heavy WebP files in place
for src in sorted(walk('img', ('.webp',))):
    if src in renames.values():
        continue
    b = os.path.getsize(src)
    if b < 400_000:
        continue
    tmp = src + '.tmp.webp'
    encode(src, tmp)
    a = os.path.getsize(tmp)
    if a < b * 0.9:
        os.replace(tmp, src); before += b; after += a
    else:
        os.remove(tmp)

# 3) update references in text files
changed = 0
for f in walk('.', TEXT_EXT):
    if f.endswith('compress_images.py'):
        continue
    s = open(f, encoding='utf-8').read()
    n = s
    for old, new in renames.items():
        if old in n:
            n = n.replace(old, new)
    if n != s:
        open(f, 'w', encoding='utf-8').write(n)
        changed += 1
        print('updated refs:', f.encode('ascii', 'replace').decode())

print(f'converted {len(renames)} files; {before/1e6:.1f} MB -> {after/1e6:.1f} MB; {changed} text files updated')
