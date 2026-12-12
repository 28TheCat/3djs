"""Generate the illustrated-window overlay and matching card back."""

import math
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from make_card_frames import BACKS, H, OUT, S, W, ellipse, line, p, poly, rr


FONT_DIR = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts'
DARK = '#163b36'
GOLD = '#e8bd69'
CREAM = '#f6eccd'


def text(draw, position, value, size, color=DARK, *, bold=False, anchor='lt'):
    filename = 'msyhbd.ttc' if bold else 'msyh.ttc'
    font = ImageFont.truetype(str(FONT_DIR / filename), p(size))
    draw.text(tuple(map(p, position)), value, font=font, fill=color, anchor=anchor)


def leaf_badge(draw, x, y, radius):
    ellipse(draw, x, y, radius, radius, '#1b614c', '#317e60', 2)
    points = [(x-radius*.51, y+radius*.40), (x-radius*.29, y-radius*.23),
              (x+radius*.52, y-radius*.56), (x+radius*.38, y+radius*.15),
              (x+radius*.08, y+radius*.46)]
    poly(draw, points, '#e2f0ba')
    line(draw, [(x-radius*.53, y+radius*.58), (x+radius*.21, y-radius*.22)],
         '#82b975', 2)


def make_front():
    card = Image.new('RGBA', (W*S, H*S))
    draw = ImageDraw.Draw(card)
    rr(draw, (6, 6, 714, 1074), 50, '#254640', 4, fill=GOLD)
    rr(draw, (17, 17, 703, 1063), 43, '#fff1bb', 3)
    rr(draw, (27, 27, 693, 1053), 36, '#558167', 3, fill=CREAM)
    rr(draw, (41, 41, 679, 149), 23, '#8ba780', 2, fill='#e3edc7')
    text(draw, (62, 56), '基础形态', 19, '#496b54', bold=True)
    text(draw, (61, 84), '苔灯狸', 47, bold=True)
    text(draw, (535, 113), 'HP', 22, '#39614b', bold=True, anchor='rb')
    text(draw, (605, 117), '90', 45, bold=True, anchor='rb')
    leaf_badge(draw, 641, 97, 23)

    rr(draw, (47, 157, 673, 639), 26, '#23544a', 3, fill='#6e9d75')
    rr(draw, (55, 165, 665, 632), 20, None, fill=(0, 0, 0, 0))
    rr(draw, (53, 643, 667, 680), 13, '#acb38b', 2, fill='#e3e7bc')
    text(draw, (69, 661), '野外图鉴   ·   森林系', 20, '#395d47', bold=True, anchor='lm')
    text(draw, (648, 661), '01 / 12', 19, '#395d47', anchor='rm')

    rr(draw, (47, 689, 673, 986), 20, '#acb38b', 2, fill='#fbf3d9')
    text(draw, (64, 710), '技能', 19, '#496b54', bold=True)
    line(draw, [(116, 719), (648, 719)], '#b0b68e', 2)
    for y, cost, name, damage, description in (
        (780, 1, '孢光探路', '20', '以微光标记前方的安全路线。'),
        (904, 2, '苔藤突袭', '60', '借藤蔓跃起，从树冠发起突袭。'),
    ):
        for index in range(cost):
            leaf_badge(draw, 81+index*36, y, 15)
        text(draw, (142, y), name, 34, bold=True, anchor='lm')
        text(draw, (642, y), damage, 36, bold=True, anchor='rm')
        text(draw, (142, y+44), description, 22, '#4f6150', anchor='lm')
    line(draw, [(65, 848), (653, 848)], '#c3c49f', 2)
    text(draw, (60, 1018), '野外图鉴 · 记录 001', 19, '#496b54', anchor='lm')
    text(draw, (660, 1018), '森途系列', 19, '#496b54', anchor='rm')
    card.resize((W, H), Image.Resampling.LANCZOS).save(OUT / 'field-guide-tcg-front.png')


def make_back():
    back = Image.new('RGB', (W*S, H*S), '#0e2333')
    draw = ImageDraw.Draw(back)
    rr(draw, (9, 9, 711, 1071), 51, '#2e4655', 3, fill='#19364a')
    rr(draw, (17, 17, 703, 1063), 44, GOLD, 6)
    rr(draw, (32, 32, 688, 1048), 35, '#659780', 2)
    rr(draw, (45, 45, 675, 1035), 26, '#366275', 2, fill='#122f44')

    # Offset elliptical tracks surround the badge without intersecting the frame.
    for index in range(10):
        rx, ry = 148+index*12, 210+index*16
        points = []
        for step in range(181):
            t = math.tau * step / 180
            x, y = rx * math.cos(t), ry * math.sin(t)
            points.append((360+x*.89-y*.456, 540+x*.456+y*.89))
        line(draw, points, '#407f7f' if index % 3 == 0 else '#26516a', 2)

    for y, label in ((132, '野外图鉴'), (948, '森途系列')):
        rr(draw, (208, y-28, 512, y+28), 23, '#557f76', 2, fill='#122f44')
        text(draw, (360, y), label, 32, CREAM, bold=True, anchor='mm')

    ellipse(draw, 360, 540, 172, 172, '#10293c', GOLD, 4)
    ellipse(draw, 360, 540, 157, 157, None, '#6db5a2', 2)
    for index in range(16):
        angle = math.tau * index / 16
        x = 360+143*math.cos(angle)
        y = 540+143*math.sin(angle)
        ellipse(draw, x, y, 3, 3, GOLD if index % 4 == 0 else '#54847c')
    poly(draw, [(360, 420), (452, 504), (430, 627), (360, 665),
                (290, 627), (268, 504)], '#2b635d', GOLD, 5)
    poly(draw, [(360, 441), (430, 508), (410, 610), (360, 646),
                (310, 610), (290, 508)], '#163a45', '#8bc6ac', 2)
    leaf_badge(draw, 360, 540, 56)
    back.resize((W, H), Image.Resampling.LANCZOS).save(BACKS / 'field-guide-tcg-back.png')


if __name__ == '__main__':
    make_front()
    make_back()
