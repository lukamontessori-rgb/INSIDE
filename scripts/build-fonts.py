"""Build the one self-hosted font file INSIDE uses (rule book Part 5.2, budget Part 13.1).

Input:  InterVariable.ttf from the official Inter 4.1 release
        https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip
        (sha256 of the zip: 9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e)
Output: src/assets/fonts/inter-var-latin.woff2

What it does:
  1. Keeps only Basic Latin, Latin-1, the letters Slovenian and its neighbours
     need (c/s/z with caron, c with acute, d with stroke) and a few symbols.
  2. Keeps 'tnum' so numbers can use font-variant-numeric: tabular-nums.
  3. Limits the weight axis to 400-700 and pins optical size to 14 (text size).

Run (needs Python with fonttools + brotli; not part of the site build):
  python3 scripts/build-fonts.py path/to/InterVariable.ttf
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

UNICODES = (
    list(range(0x20, 0x7F))  # Basic Latin
    + list(range(0xA0, 0x100))  # Latin-1 Supplement (é, ü, °, ×, ·, …)
    + [0x0106, 0x0107, 0x010C, 0x010D, 0x0110, 0x0111]  # Ć ć Č č Đ đ
    + [0x0160, 0x0161, 0x017D, 0x017E, 0x0152, 0x0153]  # Š š Ž ž Œ œ
    + [0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E]  # dashes, quotes
    + [0x2022, 0x2026, 0x2032, 0x2033, 0x2039, 0x203A, 0x20AC]  # • … ′ ″ ‹ › €
    + [0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2248, 0x2264, 0x2265]  # arrows − ≈ ≤ ≥
)

FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "case", "tnum"]


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    out = Path(__file__).resolve().parent.parent / "src/assets/fonts/inter-var-latin.woff2"

    font = TTFont(src, lazy=False)

    options = subset.Options()
    options.layout_features = FEATURES
    options.flavor = "woff2"
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=UNICODES)
    subsetter.subset(font)
    font = instancer.instantiateVariableFont(font, {"wght": (400, 700), "opsz": 14})

    out.parent.mkdir(parents=True, exist_ok=True)
    font.flavor = "woff2"
    font.save(out)
    print(f"{out}: {out.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
