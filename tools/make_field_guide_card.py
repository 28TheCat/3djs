"""Draw a matched front overlay and back for the Field Guide card."""

import math

from PIL import Image, ImageDraw

from make_card_frames import BACKS, H, OUT, S, W, ellipse, line, poly, rr


INK = '#142b33'
GOLD = '#efc477'
CREAM = '#ffebba'
TEAL = '#72d6c1'


def render_front():
    front = Image.new('RGBA', (W * S, H * S))
    draw = ImageDraw.Draw(front)
    rr(draw, (6, 6, 714, 1074), 49, INK, 43)
    rr(draw, (13, 13, 707, 1067), 45, '#816448', 15)
    rr(draw, (17, 17, 703, 1063), 42, GOLD, 6)
    rr(draw, (27, 27, 693, 1053), 33, CREAM, 2)

    # Match the editor's artwork window. Leave every pixel inside it clear.
    rr(draw, (39, 51, 681, 791), 28, '#437975', 7)
    rr(draw, (42, 54, 678, 788), 25, TEAL, 2)
    for x in (47, 673):
        sign = 1 if x < W / 2 else -1
        for y, direction in ((58, 1), (783, -1)):
            line(draw, [(x - sign * 10, y + direction * 25),
                        (x - sign * 10, y + direction * 11),
                        (x + sign * 10, y - direction * 12),
                        (x + sign * 47, y - direction * 12)], GOLD, 3)

    # The editor paints the title and description at y=923 and y=999.
    rr(draw, (32, 803, 688, 1044), 23, '#467d75', 2, fill=INK)
    line(draw, [(50, 850), (247, 850), (267, 831), (447, 831),
                (467, 850), (670, 850)], '#487971', 2)
    for x in (345, 360, 375):
        ellipse(draw, x, 831, 3, 3, fill=GOLD if x == 360 else TEAL)
    line(draw, [(50, 947), (670, 947)], '#487971', 2)
    line(draw, [(50, 1021), (322, 1021)], '#487971', 2)
    line(draw, [(398, 1021), (670, 1021)], '#487971', 2)
    poly(draw, [(360, 1015), (369, 1021), (360, 1027), (351, 1021)], GOLD)
    rr(draw, (46.8, 59.4, 673.2, 783), 22.7, None, fill=(0, 0, 0, 0))
    front.resize((W, H), Image.Resampling.LANCZOS).save(OUT / 'field-guide-front.png')


def render_back():
    back = Image.new('RGB', (W * S, H * S), INK)
    draw = ImageDraw.Draw(back)
    rr(draw, (13, 13, 707, 1067), 45, '#816448', 16)
    rr(draw, (17, 17, 703, 1063), 42, GOLD, 6)
    rr(draw, (27, 27, 693, 1053), 33, CREAM, 2)
    rr(draw, (40, 40, 680, 1040), 26, '#487971', 3)

    # Paired contour lines meet around the compass at the center.
    for offset in range(9):
        points = []
        for x in range(54, 667, 3):
            t = (x - 54) / 612
            y = 183 + 24 * offset + 170 * math.sin(math.pi * t) ** 2
            y += 23 * math.sin(2 * math.pi * t)
            points.append((x, y))
        color = '#467c76' if offset % 3 == 0 else '#264c51'
        line(draw, points, color, 2)
        line(draw, [(W-x, H-y) for x, y in points], color, 2)

    for y in (107, 973):
        poly(draw, [(360, y-26), (382, y), (360, y+26), (338, y)],
             '#255257', GOLD, 2)
        line(draw, [(266, y), (324, y)], '#487971', 2)
        line(draw, [(396, y), (454, y)], '#487971', 2)
        ellipse(draw, 360, y, 4, 4, fill=CREAM)

    ellipse(draw, 360, 540, 194, 194, fill='#132832', outline=GOLD, width=4)
    ellipse(draw, 360, 540, 178, 178, outline='#467c76', width=2)
    ellipse(draw, 360, 540, 149, 149, fill='#1b3a43', outline=TEAL, width=2)
    for index in range(24):
        angle = math.tau * index / 24
        dx, dy = math.cos(angle), math.sin(angle)
        inner = 158 if index % 6 == 0 else 166
        line(draw, [(360 + inner*dx, 540 + inner*dy),
                    (360 + 176*dx, 540 + 176*dy)],
             GOLD if index % 6 == 0 else '#76a6a0', 3 if index % 6 == 0 else 1)
    for tip, left, right, color in (
        ((360, 412), (334, 514), (386, 514), CREAM),
        ((488, 540), (386, 514), (386, 566), TEAL),
        ((360, 668), (386, 566), (334, 566), CREAM),
        ((232, 540), (334, 566), (334, 514), TEAL),
    ):
        poly(draw, [tip, left, (360, 540), right], color, '#142b33', 2)
    poly(draw, [(360, 495), (405, 540), (360, 585), (315, 540)],
         '#204950', GOLD, 4)
    ellipse(draw, 360, 540, 12, 12, fill=GOLD, outline=CREAM, width=2)
    back.resize((W, H), Image.Resampling.LANCZOS).save(BACKS / 'field-guide-back.png')


if __name__ == '__main__':
    render_front()
    render_back()
