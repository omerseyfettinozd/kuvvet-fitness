import sys, json, numpy as np
from PIL import Image
D, OUT = sys.argv[1], sys.argv[2]
meta = {m["id"]: m for m in json.load(open(f"{D}/kaslar.json"))}
def ids_of(path):
    a = np.asarray(Image.open(path).convert("RGBA")).astype(int)
    mus = (a[..., 2] > 200) & (a[..., 3] > 0)
    return np.where(mus, np.rint(a[..., 0] / 8) + 32 * np.rint(a[..., 1] / 8), 0).astype(int)
used = set()
for v in ("on", "arka"):
    i1, i2 = ids_of(f"{D}/{v}_kimlik.png"), ids_of(f"{D}/{v}_kimlik2.png")
    obl = np.isin(i1, [k for k, m in meta.items() if "oblique" in m["ad"].lower() and "abdominal" in m["ad"].lower()])
    rect = np.isin(i2, [k for k, m in meta.items() if m["ad"].lower().startswith("rectus abdominis")])
    ids = np.where(obl & rect, i2, i1)
    print(v, "rectus'a aktarılan piksel", int((obl & rect).sum()))
    used |= set(np.unique(ids[ids > 0]).tolist())
    out = np.zeros(ids.shape + (4,), np.uint8)
    out[..., 0] = ids % 256; out[..., 1] = ids // 256; out[..., 3] = np.where(ids > 0, 255, 0)
    Image.fromarray(out, "RGBA").save(f"{OUT}/kas-{v}-kimlik.png", optimize=True)
    for k in ("gri", "kirmizi"):
        Image.open(f"{D}/{v}_{k}.png").save(f"{OUT}/kas-{v}-{k}.webp", quality=84, method=6)
# Yalnız görünen kaslar: [ad, grup|null]
lst = {str(i): [meta[i]["ad"], meta[i]["grup"]] for i in sorted(used)}
json.dump(lst, open(f"{OUT}/kaslar.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("kas", len(lst))
