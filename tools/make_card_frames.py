"""Generate transparent 2:3 card-frame overlays for the template uploader."""

from pathlib import Path
from PIL import Image, ImageDraw

W, H, S = 720, 1080, 3
OUT = Path(__file__).resolve().parents[1] / "public" / "frames"
OUT.mkdir(parents=True, exist_ok=True)
BACKS = OUT.parent / "backs"
BACKS.mkdir(parents=True, exist_ok=True)


def canvas():
    return Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))


def p(v):
    return round(v * S)


def box(x0, y0, x1, y1):
    return (p(x0), p(y0), p(x1), p(y1))


def line(d, points, color, width=1, joint="curve"):
    d.line([(p(x), p(y)) for x, y in points], fill=color, width=p(width), joint=joint)


def ellipse(d, x, y, rx, ry, fill=None, outline=None, width=1):
    d.ellipse(box(x-rx, y-ry, x+rx, y+ry), fill=fill, outline=outline, width=p(width))


def rr(d, rect, radius, color, width=1, fill=None):
    d.rounded_rectangle(box(*rect), radius=p(radius), fill=fill, outline=color, width=p(width))


def poly(d, points, fill=None, outline=None, width=1):
    d.polygon([(p(x), p(y)) for x, y in points], fill=fill)
    if outline:
        line(d, points + [points[0]], outline, width)


def finish(im, name):
    im.resize((W, H), Image.Resampling.LANCZOS).save(OUT / name)


def gold_relic():
    im = canvas(); d = ImageDraw.Draw(im)
    dark = (84, 53, 18, 230); gold = (228, 188, 100, 255)
    light = (255, 229, 163, 255); warm = (176, 119, 47, 245)
    rr(d, (12, 12, 708, 1068), 39, dark, 22)
    rr(d, (16, 16, 704, 1064), 37, gold, 8)
    rr(d, (29, 29, 691, 1051), 30, light, 2)
    rr(d, (43, 43, 677, 1037), 22, warm, 4)
    rr(d, (57, 58, 663, 1022), 15, (231, 189, 98, 160), 2)
    for cx in (67, 653):
        for cy in (72, 1008):
            ellipse(d, cx, cy, 22, 22, fill=dark, outline=light, width=3)
            ellipse(d, cx, cy, 12, 12, fill=warm, outline=gold, width=2)
            ellipse(d, cx, cy, 5, 5, fill=light)
    for x0, x1 in ((98, 315), (405, 622)):
        line(d, [(x0, 32), (x1, 32)], light, 2)
        line(d, [(x0, 1048), (x1, 1048)], light, 2)
    for y in (27, 1053):
        direction = 1 if y < 500 else -1
        poly(d, [(360, y), (383, y+direction*24), (360, y+direction*47),
                 (337, y+direction*24)], dark, light, 3)
        ellipse(d, 360, y+direction*24, 8, 8, gold)
        for side in (-1, 1):
            for i in range(3):
                x = 360 + side * (50 + i*28)
                line(d, [(x, y+direction*8), (x+side*15, y+direction*19),
                         (x, y+direction*30)], gold, 3)
                ellipse(d, x+side*16, y+direction*19, 3, 3, light)
    for side in (-1, 1):
        x = 35 if side == -1 else 685
        for y in (220, 360, 500, 640, 780, 920):
            poly(d, [(x, y-13), (x+side*10, y), (x, y+13), (x-side*6, y)],
                 dark, gold, 2)
            ellipse(d, x, y, 3, 3, light)
    finish(im, "gold-relic.png")


def neon_circuit():
    im = canvas(); d = ImageDraw.Draw(im)
    cyan = (66, 232, 245, 255); deep = (16, 82, 118, 245)
    pale = (190, 255, 255, 235)
    # Angular double rim and technical corner brackets.
    pts = [(66, 15), (654, 15), (705, 66), (705, 1014), (654, 1065),
           (66, 1065), (15, 1014), (15, 66)]
    line(d, pts + [pts[0]], deep, 18)
    line(d, pts + [pts[0]], cyan, 4)
    inner = [(81, 39), (639, 39), (681, 81), (681, 999), (639, 1041),
             (81, 1041), (39, 999), (39, 81)]
    line(d, inner + [inner[0]], pale, 2)
    for side in (-1, 1):
        x = 25 if side == -1 else 695
        xi = 95 if side == -1 else 625
        for y in (165, 330, 750, 915):
            line(d, [(x, y-46), (x, y+46), (xi, y+46)], cyan, 4)
            line(d, [(xi, y+46), (xi+side*22, y+68)], deep, 3)
            ellipse(d, xi, y+46, 5, 5, pale)
        for y in (255, 500, 825):
            line(d, [(x, y), (x+side*12, y+12), (x+side*12, y+51)], pale, 2)
    for y, direction in ((28, 1), (1052, -1)):
        line(d, [(228, y), (292, y), (312, y+direction*18),
                 (408, y+direction*18), (428, y), (492, y)], cyan, 4)
        for x in (270, 450):
            ellipse(d, x, y, 4, 4, pale)
        poly(d, [(360, y-10*direction), (379, y+8*direction),
                 (360, y+26*direction), (341, y+8*direction)], deep, cyan, 3)
    for y in (95, 985):
        for x in (120, 138, 156, 564, 582, 600):
            line(d, [(x, y), (x+8, y)], cyan, 3)
    finish(im, "neon-circuit.png")


def moonlit_gothic():
    im = canvas(); d = ImageDraw.Draw(im)
    violet = (152, 126, 208, 250); silver = (218, 211, 243, 255)
    dark = (54, 39, 86, 235)
    rr(d, (13, 13, 707, 1067), 45, dark, 24)
    rr(d, (18, 18, 702, 1062), 42, violet, 6)
    rr(d, (33, 33, 687, 1047), 30, silver, 2)
    rr(d, (49, 49, 671, 1031), 23, (145, 122, 196, 150), 2)
    # Tall lancet arch at the top and matching inverted point below.
    for y, flip in ((20, 1), (1060, -1)):
        poly(d, [(251, y), (291, y+flip*25), (360, y+flip*96),
                 (429, y+flip*25), (469, y)], dark, violet, 4)
        line(d, [(281, y+flip*13), (360, y+flip*79),
                 (439, y+flip*13)], silver, 2)
        ellipse(d, 360, y+flip*47, 15, 15, dark, silver, 3)
        ellipse(d, 360, y+flip*47, 5, 5, silver)
        for side in (-1, 1):
            for step in range(3):
                x = 215 + step*19 if side == -1 else 505-step*19
                yy = y + flip*(12 + step*8)
                poly(d, [(x, yy-9), (x+8, yy), (x, yy+9), (x-8, yy)],
                     violet, silver, 2)
    for x in (45, 675):
        for y in (175, 270, 365, 715, 810, 905):
            poly(d, [(x, y-13), (x+9, y), (x, y+13), (x-9, y)],
                 dark, violet, 2)
            ellipse(d, x, y, 2, 2, silver)
        line(d, [(x, 415), (x-12 if x < 360 else x+12, 440),
                 (x, 465)], violet, 3)
        line(d, [(x, 615), (x-12 if x < 360 else x+12, 640),
                 (x, 665)], violet, 3)
    for cx in (69, 651):
        for cy in (69, 1011):
            ellipse(d, cx, cy, 16, 16, dark, violet, 3)
            ellipse(d, cx, cy, 5, 5, silver)
    finish(im, "moonlit-gothic.png")


def clean_silver():
    im = canvas(); d = ImageDraw.Draw(im)
    steel = (137, 163, 184, 245); bright = (235, 244, 250, 255)
    blue = (81, 140, 180, 230)
    rr(d, (15, 15, 705, 1065), 34, steel, 10)
    rr(d, (19, 19, 701, 1061), 31, bright, 3)
    rr(d, (34, 34, 686, 1046), 22, blue, 2)
    for y in (37, 1043):
        line(d, [(185, y), (305, y)], bright, 2)
        line(d, [(415, y), (535, y)], bright, 2)
        poly(d, [(360, y-13), (373, y), (360, y+13), (347, y)],
             blue, bright, 2)
    for cx in (55, 665):
        for cy in (55, 1025):
            ellipse(d, cx, cy, 5, 5, bright)
    for x in (27, 693):
        for y in (295, 540, 785):
            line(d, [(x, y-20), (x, y+20)], bright, 2)
            ellipse(d, x, y, 3, 3, blue)
    finish(im, "clean-silver.png")


def back_ground(top, bottom):
    """An opaque dark gradient that stays visible through the matching frame."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = abs(y - H / 2) / (H / 2)
        color = tuple(round(bottom[i] * (1-t) + top[i] * t) for i in range(3)) + (255,)
        d.line([(0, y), (W, y)], fill=color)
    return im.resize((W*S, H*S), Image.Resampling.NEAREST)


def finish_back(im, frame, name):
    # Translucent ornamental strokes are color details; a card-back upload must
    # remain fully opaque, including at those strokes.
    im = im.convert("RGB").convert("RGBA")
    im = Image.alpha_composite(im, Image.open(OUT / frame).convert("RGBA").resize((W*S, H*S), Image.Resampling.BICUBIC))
    im.resize((W, H), Image.Resampling.LANCZOS).save(BACKS / name)


def gold_relic_back():
    im = back_ground((27, 18, 11), (67, 43, 20)); d = ImageDraw.Draw(im)
    gold = (228, 188, 100, 255); pale = (255, 232, 176, 255)
    for r in (290, 250, 206, 170):
        ellipse(d, 360, 540, r, r, outline=(185, 129, 53, 120), width=2)
    for r in (142, 126, 108):
        ellipse(d, 360, 540, r, r, outline=gold if r == 126 else pale, width=3)
    for i in range(12):
        import math
        a = math.pi * i / 6
        x, y = 360 + 220*math.sin(a), 540 + 220*math.cos(a)
        poly(d, [(x, y-12), (x+8, y), (x, y+12), (x-8, y)],
             (106, 67, 25, 255), gold, 2)
    poly(d, [(360, 415), (478, 540), (360, 665), (242, 540)],
         (79, 49, 20, 255), gold, 8)
    poly(d, [(360, 441), (452, 540), (360, 639), (268, 540)],
         (41, 29, 15, 255), pale, 3)
    ellipse(d, 360, 540, 47, 47, (157, 107, 43, 255), pale, 4)
    poly(d, [(360, 501), (372, 528), (399, 540), (372, 552),
             (360, 579), (348, 552), (321, 540), (348, 528)],
         pale)
    finish_back(im, "gold-relic.png", "gold-relic-back.png")


def neon_circuit_back():
    im = back_ground((5, 22, 39), (11, 60, 82)); d = ImageDraw.Draw(im)
    cyan = (66, 232, 245, 255); pale = (190, 255, 255, 255)
    for x in range(95, 690, 38):
        line(d, [(x, 95), (x, 985)], (27, 131, 157, 55), 1)
    for y in range(100, 1000, 38):
        line(d, [(75, y), (645, y)], (27, 131, 157, 55), 1)
    for r in (252, 213, 176, 144):
        ellipse(d, 360, 540, r, r, outline=(66, 232, 245, 160), width=2)
    poly(d, [(360, 386), (514, 540), (360, 694), (206, 540)],
         (7, 30, 52, 255), cyan, 5)
    poly(d, [(360, 416), (484, 540), (360, 664), (236, 540)],
         None, pale, 2)
    for side in (-1, 1):
        for y in (330, 750):
            x = 110 if side == -1 else 610
            line(d, [(x, y), (x-side*70, y), (x-side*100, y+side*30)], cyan, 3)
            ellipse(d, x, y, 5, 5, pale)
    for r in (77, 59):
        ellipse(d, 360, 540, r, r, outline=cyan, width=4)
    poly(d, [(360, 483), (417, 540), (360, 597), (303, 540)],
         (22, 104, 135, 255), pale, 3)
    finish_back(im, "neon-circuit.png", "neon-circuit-back.png")


def moonlit_gothic_back():
    im = back_ground((19, 16, 38), (51, 35, 79)); d = ImageDraw.Draw(im)
    violet = (167, 144, 220, 255); pale = (222, 215, 249, 255)
    for r in (278, 238, 197):
        ellipse(d, 360, 540, r, r, outline=(130, 105, 184, 115), width=2)
    for side in (-1, 1):
        x = 150 if side == -1 else 570
        line(d, [(x, 240), (x-side*65, 540), (x, 840)], violet, 2)
        for y in (300, 780):
            poly(d, [(x, y-13), (x+9, y), (x, y+13), (x-9, y)],
                 (65, 48, 102, 255), pale, 2)
    ellipse(d, 360, 540, 154, 154, (39, 28, 72, 255), violet, 5)
    ellipse(d, 360, 540, 132, 132, outline=pale, width=2)
    ellipse(d, 360, 540, 93, 93, fill=(139, 123, 194, 255), outline=pale, width=4)
    ellipse(d, 387, 513, 87, 87, fill=(39, 28, 72, 255))
    for x, y in ((360, 373), (360, 707), (190, 540), (530, 540)):
        poly(d, [(x, y-10), (x+7, y), (x, y+10), (x-7, y)], pale)
    finish_back(im, "moonlit-gothic.png", "moonlit-gothic-back.png")


def clean_silver_back():
    im = back_ground((22, 34, 48), (65, 88, 107)); d = ImageDraw.Draw(im)
    steel = (144, 184, 206, 255); pale = (235, 246, 251, 255)
    for r in (280, 245, 205, 170):
        ellipse(d, 360, 540, r, r, outline=(171, 214, 232, 105), width=2)
    for y in (198, 882):
        line(d, [(255, y), (465, y)], steel, 2)
        ellipse(d, 360, y, 4, 4, pale)
    ellipse(d, 360, 540, 137, 137, (34, 56, 73, 255), steel, 5)
    ellipse(d, 360, 540, 114, 114, outline=pale, width=2)
    poly(d, [(360, 435), (465, 540), (360, 645), (255, 540)],
         (69, 117, 149, 255), pale, 4)
    poly(d, [(360, 470), (430, 540), (360, 610), (290, 540)],
         (25, 45, 65, 255), steel, 3)
    ellipse(d, 360, 540, 19, 19, pale)
    finish_back(im, "clean-silver.png", "clean-silver-back.png")


if __name__ == "__main__":
    gold_relic(); neon_circuit(); moonlit_gothic(); clean_silver()
    gold_relic_back(); neon_circuit_back(); moonlit_gothic_back(); clean_silver_back()
    print(OUT, BACKS)
