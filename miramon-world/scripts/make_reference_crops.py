"""Make square, white-background reference crops for image-to-image generation."""
import sys
import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage

S = sys.argv[1]
OUT = sys.argv[2]
R1 = f"{S}/p1/references/01_title_preferred.png"
R8 = f"{S}/p2/references/08_monster_visual_reference_A.png"
R9 = f"{S}/p2/references/09_monster_visual_reference_B.png"

crops = {
    "tech": (R8, (15, 210, 190, 330)),
    "agri": (R8, (210, 205, 385, 330)),
    "ener": (R8, (405, 205, 580, 330)),
    "logi": (R8, (600, 205, 780, 330)),
    "aqua": (R8, (800, 210, 975, 335)),
    "friz": (R8, (995, 205, 1175, 322)),
    "seed": (R8, (15, 500, 190, 630)),
    "gear": (R8, (205, 500, 385, 630)),
    "cure": (R8, (600, 495, 780, 630)),
    "link": (R8, (795, 495, 975, 630)),
    "dro": (R9, (268, 430, 410, 540)),
}
sess = new_session("isnet-anime")
for key, (src, box) in crops.items():
    im = Image.open(src).convert("RGB").crop(box)
    cut = remove(im, session=sess, post_process_mask=True)
    arr = np.array(cut)
    a = arr[:, :, 3]
    lab, n = ndimage.label(a > 40)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
        # keep components larger than 8% of the biggest one
        big = sizes.max()
        keep = [i + 1 for i, s in enumerate(sizes) if s > big * 0.08]
        arr[:, :, 3] = np.where(np.isin(lab, keep), a, 0)
    cut = Image.fromarray(arr)
    cut = cut.crop(cut.getbbox())
    side = int(max(cut.size) * 1.2)
    bg = Image.new("RGBA", (side, side), (255, 255, 255, 255))
    bg.alpha_composite(cut, ((side - cut.width) // 2, (side - cut.height) // 2))
    bg = bg.convert("RGB").resize((768, 768), Image.LANCZOS)
    bg.save(f"{OUT}/ref_{key}.png")
    print(key, cut.size)
