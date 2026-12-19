"""Build the site's static assets: subset web fonts, resized images, favicons and the link-preview card.

Run from the repository root with the shared venv, after any change to page text:

    E:/projects/.venv/Scripts/python.exe -I tools/build_assets.py --fonts-src <dir>

<dir> must hold the original OFL fonts (not committed, ~10 MB):
    PretendardVariable.ttf     https://github.com/orioncactus/pretendard/releases (public/variable/)
    NanumMyeongjo-Regular.ttf  https://github.com/google/fonts/tree/main/ofl/nanummyeongjo

Fonts are cut down to the characters the pages use, so a new character added to the HTML
falls back to a system font until this script runs again. Both fonts carry a Reserved Font
Name under the SIL OFL 1.1, so the subsets are renamed (Intro Sans / Intro Serif KO); the
original copyright notices stay in the font files and in fonts/OFL-*.txt.
"""
import argparse
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
# Every file whose visible text uses the fonts (script.js holds the copy-toast and title strings)
PAGES = [ROOT / "index.html", ROOT / "publications.html", ROOT / "404.html", ROOT / "script.js"]
SOURCE_IMAGES = ROOT / "tools" / "source-images"

# Characters always kept in the sans subset, whatever the pages say today.
BASE_RANGES = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2027), (0x2030, 0x205E), (0x2190, 0x2199)]
RENAME_IDS = {1, 3, 4, 6, 16, 17, 18, 21, 22, 25}  # family / unique / full / PostScript names, never 0 (copyright)

LOGOS = {  # source file in tools/source-images -> output name, longest side in px (2x the 18-20 px shown)
    "logo_pq.png": "sapiensq", "aipia_logo.png": "aipia", "aio2o-logo.png": "aio2o",
    "basgenbio-logo.png": "basgenbio", "hf-logo.png": "huggingface",
}


def page_text() -> str:
    return "".join(p.read_text(encoding="utf-8") for p in PAGES if p.exists())


def quote_text() -> str:
    """Characters inside the Korean pull-quote, the only place the serif face is used."""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    return "".join(re.findall(r'<p class="q">(.*?)</p>', html, flags=re.S))


def rename(font: TTFont, old: list[str], family: str, postscript: str) -> None:
    for rec in font["name"].names:
        if rec.nameID not in RENAME_IDS and rec.nameID < 256:  # 256+ are named-instance names
            continue
        text = rec.toUnicode()
        is_ps = rec.nameID in (3, 6, 25) or (rec.nameID >= 256 and " " not in text)
        for o in old:
            text = text.replace(o, postscript if is_ps else family)
        rec.string = text


def build_font(src: Path, dst: Path, text: str, old: list[str], family: str, postscript: str) -> None:
    font = TTFont(src)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    rename(font, old, family, postscript)
    font.flavor = "woff2"
    dst.parent.mkdir(parents=True, exist_ok=True)
    font.save(dst)
    print(f"font  {dst.relative_to(ROOT)}  {dst.stat().st_size // 1024} KB  ({len(set(text))} chars)")


def save(img: Image.Image, dst: Path, **kw) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, **kw)
    print(f"image {dst.relative_to(ROOT)}  {img.size[0]}x{img.size[1]}  {dst.stat().st_size // 1024} KB")


def build_images(fonts_src: Path) -> None:
    avatar = Image.open(SOURCE_IMAGES / "character_img.jpg").convert("RGB")
    save(avatar.resize((360, 360), Image.LANCZOS), ROOT / "img" / "avatar.webp", quality=86, method=6)
    save(avatar.resize((180, 180), Image.LANCZOS), ROOT / "img" / "apple-touch-icon.png", optimize=True)
    save(avatar.resize((48, 48), Image.LANCZOS), ROOT / "img" / "favicon.png", optimize=True)

    for src, name in LOGOS.items():
        img = Image.open(SOURCE_IMAGES / src).convert("RGBA")
        img.thumbnail((64, 64), Image.LANCZOS)
        save(img, ROOT / "img" / "logos" / f"{name}.webp", lossless=True, method=6)

    build_card(avatar, fonts_src / "PretendardVariable.ttf", ROOT / "img" / "og-card.png")


# The home page headline, broken by meaning rather than by width
TAGLINE = ("I build and evaluate AI systems", "for human behavior modeling", "and context-aware interaction.")


def build_card(avatar: Image.Image, font_path: Path, dst: Path) -> None:
    """1200x630 link-preview image for LinkedIn, KakaoTalk, Slack and X."""
    W, H, ink, muted, accent = 1200, 630, (22, 24, 33), (95, 101, 117), (67, 56, 202)
    card = Image.new("RGB", (W, H), (250, 250, 249))
    draw = ImageDraw.Draw(card)

    def face(size: int, weight: str) -> ImageFont.FreeTypeFont:
        f = ImageFont.truetype(str(font_path), size)
        f.set_variation_by_name(weight)
        return f

    mask = Image.new("L", (300, 300), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 299, 299), fill=255)
    card.paste(ImageOps.fit(avatar, (300, 300)), (90, 165), mask)

    x = 450
    draw.text((x, 150), "Jae Young Suh", font=face(68, "Bold"), fill=ink)
    draw.text((x, 238), "서재영 · Founding Engineer, SAPIENSQ", font=face(30, "Medium"), fill=muted)
    tagline, y = face(36, "SemiBold"), 312
    for line in TAGLINE:
        assert draw.textlength(line, font=tagline) <= W - x - 60, line
        draw.text((x, y), line, font=tagline, fill=ink)
        y += 48
    draw.rectangle((x, 470, x + 64, 474), fill=accent)
    draw.text((x, 492), "tjwodud04.github.io/intro", font=face(28, "Medium"), fill=accent)
    save(card, dst, optimize=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--fonts-src", type=Path, required=True, help="folder with the original OFL font files")
    args = ap.parse_args()

    base = "".join(chr(c) for lo, hi in BASE_RANGES for c in range(lo, hi + 1))
    build_font(args.fonts_src / "PretendardVariable.ttf", ROOT / "fonts" / "intro-sans.woff2",
               base + page_text(), ["Pretendard Variable", "PretendardVariable", "Pretendard"],
               "Intro Sans", "IntroSans")
    build_font(args.fonts_src / "NanumMyeongjo-Regular.ttf", ROOT / "fonts" / "intro-serif-ko.woff2",
               " .,?!" + quote_text(), ["NanumMyeongjo", "Nanum Myeongjo", "나눔명조"],
               "Intro Serif KO", "IntroSerifKO")
    build_images(args.fonts_src)


if __name__ == "__main__":
    main()
