"""Run from repo root with Pillow, fonttools and brotli after updating Spire assets."""
import json
from pathlib import Path
from hashlib import sha256
from fontTools import subset
from fontTools.ttLib import TTFont
from PIL import Image, ImageOps

data = Path("src/data")
fonts = Path("public/fonts/spire")
cards = json.loads((data / "spireMetadata.json").read_text("utf8")).values()
coverage = {}
for role, source, fields in [
    ("title", "SourceHanSansCN-Medium", ["title", "enTitle", "cost"]),
    ("body", "SourceHanSansCN-Regular", ["description", "enDescription"]),
    ("type", "SourceHanSerifCN-Bold", []),
]:
    chars = set("攻击技能能力" + "".join(chr(i) for i in range(32, 127)))
    for card in cards:
        for field in fields:
            chars.update(card.get(field) or "")
    coverage[role] = "".join(sorted(chars))
    font = TTFont(fonts / (source + ".otf"), recalcTimestamp=False)
    name = "CardStudio" + role.capitalize()
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 18):
            record.string = name.encode(record.getEncoding())
    cff = font["CFF "].cff
    cff.fontNames[0] = name
    top = cff.topDictIndex[0]
    top.FamilyName = top.FullName = name
    for i, fd in enumerate(top.FDArray):
        fd.FontName = name + "-" + str(i)
    subsetter = subset.Subsetter()
    subsetter.populate(text=coverage[role])
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(fonts / (role + ".woff2"))
(data / "spireGlyphs.json").write_text(json.dumps(coverage, ensure_ascii=False), "utf8")

root = Path("public/cards/front")
out = Path("public/spire-thumbs")
out.mkdir(exist_ok=True)
index = {}
size = 144
for folder in sorted({p.parent for p in root.glob("sts[12]/artworks/**/*.png")}):
    files = sorted(folder.glob("*.png"))
    for start in range(0, len(files), 24):
        batch = files[start:start+24]
        sheet = Image.new("RGBA", (6*size, 4*size))
        for i, path in enumerate(batch):
            with Image.open(path) as image:
                tile = ImageOps.fit(image.convert("RGBA"), (size, size), Image.Resampling.LANCZOS)
                sheet.paste(tile, (i%6*size, i//6*size))
        key = sha256(sheet.tobytes()).hexdigest()[:16]
        sheet.save(out / (key + ".webp"), quality=80)
        for i, path in enumerate(batch):
            index[path.relative_to(root).as_posix()] = [key, i]
(data / "spireThumbs.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), "utf8")
print(len(index), "thumbnails")
