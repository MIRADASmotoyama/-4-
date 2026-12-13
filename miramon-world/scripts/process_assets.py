"""Process generated source art into game-ready transparent assets.

usage: python3 -I process.py SRC_DIR OUT_ASSETS_DIR [names...]
"""
import os
import sys
import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
only = set(sys.argv[3:])
sess = None


def session():
    global sess
    if sess is None:
        sess = new_session("isnet-anime")
    return sess


def cutout(im: Image.Image, keep="largest", min_frac=0.02):
    res = remove(im.convert("RGB"), session=session(), post_process_mask=True)
    arr = np.array(res)
    a = arr[:, :, 3]
    lab, n = ndimage.label(a > 30)
    if n >= 1:
        sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
        if keep == "largest":
            k = [1 + int(np.argmax(sizes))]
        else:
            big = sizes.max()
            k = [i + 1 for i, s in enumerate(sizes) if s >= big * min_frac]
        mask = np.isin(lab, k)
        # also keep small parts close to kept area (e.g. detached sparkles) only if keep == 'all'
        arr[:, :, 3] = np.where(mask, a, 0)
    out = Image.fromarray(arr)
    bb = out.getbbox()
    return out.crop(bb) if bb else out


def components(im: Image.Image, count: int):
    """Split a lineup sheet into `count` largest components sorted left→right."""
    res = remove(im.convert("RGB"), session=session(), post_process_mask=True)
    arr = np.array(res)
    a = arr[:, :, 3]
    # dilate to merge nearby parts of the same character
    lab, n = ndimage.label(ndimage.binary_dilation(a > 30, iterations=6))
    sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
    order = np.argsort(sizes)[::-1][:count]
    parts = []
    for idx in order:
        mask = lab == (idx + 1)
        ys, xs = np.where(mask)
        sub = arr.copy()
        sub[:, :, 3] = np.where(mask, a, 0)
        img = Image.fromarray(sub).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        parts.append((xs.min(), img))
    parts.sort(key=lambda p: p[0])
    return [p[1] for p in parts]


def fit(img: Image.Image, max_side: int):
    s = max_side / max(img.size)
    if s < 1:
        img = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.LANCZOS)
    return img


def save(img: Image.Image, rel: str, max_side: int):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img = fit(img, max_side)
    img.save(path, "WEBP", quality=90, method=6)
    print(rel, img.size, os.path.getsize(path) // 1024, "KB")


def want(name):
    return not only or name in only


for f in sorted(os.listdir(SRC)):
    name, ext = os.path.splitext(f)
    if ext.lower() != ".png" or not want(name):
        continue
    im = Image.open(os.path.join(SRC, f))
    if name.startswith("mon_"):
        mid = name[4:]
        save(cutout(im), f"monsters/{mid}.webp", 720)
    elif name in ("hero_boy", "hero_girl", "dr_mira"):
        save(cutout(im), f"chars/{name}.webp", 1100)
    elif name.startswith("chibi_"):
        who = name[6:]
        parts = components(im, 3)
        for label, p in zip(["front", "back", "side"], parts):
            save(p, f"chars/{who}_{label}.webp", 360)
    elif name.startswith("npcs_"):
        # npcs_<count>_<id1>-<id2>-...
        _, count, ids = name.split("_", 2)
        parts = components(im, int(count))
        for nid, p in zip(ids.split("-"), parts):
            save(p, f"chars/npc_{nid}.webp", 900)
    elif name.startswith("bld_"):
        save(cutout(im, keep="all", min_frac=0.01), f"buildings/{name[4:]}.webp", 900)
    elif name.startswith("prop_"):
        save(cutout(im, keep="all", min_frac=0.01), f"props/{name[5:]}.webp", 512)
    elif name.startswith("bg_"):
        img = im.convert("RGB")
        path = os.path.join(OUT, f"bg/{name[3:]}.jpg")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        img = fit(img, 1920)
        img.save(path, "JPEG", quality=86, optimize=True, progressive=True)
        print(path, img.size, os.path.getsize(path) // 1024, "KB")
