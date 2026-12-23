"""把 Fusion Pixel 12px 切成按需加载的小片，输出到 public/fonts 和 src/styles/fonts.css。

只有升级字体时才需要重跑：pip install fonttools brotli && python scripts/build-fonts.py
按 OFL 的保留字体名条款，修改后的字体改名为 Mizu Pixel。
"""
import glob
import pathlib
import shutil

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
PKG = ROOT / "node_modules/@fontsource/fusion-pixel-12px-proportional-sc"
SRC = PKG / "files/fusion-pixel-12px-proportional-sc-latin-400-normal.woff2"
OUT = ROOT / "public/fonts"

cmap = set(TTFont(SRC).getBestCmap())
used = set()
for f in glob.glob(str(ROOT / "src/**/*"), recursive=True):
    if f.endswith((".md", ".astro", ".json", ".js", ".ts")):
        used |= {ord(c) for c in pathlib.Path(f).read_text(encoding="utf8")}

core = {c for c in cmap if c in used or c < 0x250 or 0x2000 <= c < 0x2700 or 0x3000 <= c < 0x3100 or 0xFF00 <= c < 0xFFF0}


def gb_level1():
    for hi in range(0xB0, 0xD8):
        for lo in range(0xA1, 0xFF):
            try:
                yield ord(bytes([hi, lo]).decode("gb2312"))
            except UnicodeDecodeError:
                pass


common = [c for c in gb_level1() if c in cmap and c not in core]
rest = sorted(cmap - core - set(common))
chunks = [sorted(core)]
chunks += [sorted(common[i : i + 700]) for i in range(0, len(common), 700)]
chunks += [rest[i : i + 1800] for i in range(0, len(rest), 1800)]


def ranges(cs):
    out, start, prev = [], cs[0], cs[0]
    for c in cs[1:] + [None]:
        if c is None or c != prev + 1:
            out.append(f"U+{start:X}" if start == prev else f"U+{start:X}-{prev:X}")
            start = c
        prev = c
    return ",".join(out)


shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir(parents=True)
css = ["/* 由 scripts/build-fonts.py 生成，不要手改 */"]


def make(cs):
    """只留下 cs 里的字，并改名"""
    font = TTFont(SRC)
    opt = subset.Options(flavor="woff2", layout_features=["*"], name_IDs=["*"])
    s = subset.Subsetter(opt)
    s.populate(unicodes=cs)
    s.subset(font)
    for rec in font["name"].names:
        if rec.nameID in (1, 3, 4, 16):
            rec.string = "Mizu Pixel"
        elif rec.nameID == 6:
            rec.string = "MizuPixel-Regular"
    return font


for i, cs in enumerate(chunks):
    make(cs).save(OUT / f"mizu-pixel-{i:02d}.woff2")
    css.append(
        "@font-face{font-family:'Mizu Pixel';font-display:swap;"
        f"src:url(/fonts/mizu-pixel-{i:02d}.woff2) format('woff2');unicode-range:{ranges(cs)}}}"
    )
(ROOT / "src/styles/fonts.css").write_text("\n".join(css) + "\n", encoding="utf8")
shutil.copy(PKG / "LICENSE", OUT / "OFL.txt")
# 根域名主页只带自己用到的字。改了那边的文字要重跑一次
home = ROOT.parent / "home"
make(sorted({ord(c) for c in (home / "index.html").read_text(encoding="utf8")} & cmap)).save(home / "mizu-pixel.woff2")
print(len(chunks), "片，首片", (OUT / "mizu-pixel-00.woff2").stat().st_size // 1024, "KB")
