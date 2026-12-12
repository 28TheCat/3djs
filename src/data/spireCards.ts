import glyphs from './spireGlyphs.json';
import { spireLayouts, type SpireLayout } from './spireLayout';
import { WIKI_PART_PATHS } from './spireWikiParts';

const WIKI = 'https://slaythespire.wiki.gg';
export const CARD_PARTS_PAGE = WIKI + '/wiki/Category:Card_Parts';

export const TYPES = { Attack: '攻击', Skill: '技能', Power: '能力' };
export const RARITIES = { Common: '普通', Uncommon: '罕见', Rare: '稀有' };
export const CLASSES = {
  Ironclad: { label: '铁甲战士', first: 'Red', color: '#a84c39' },
  Silent: { label: '静默猎手', first: 'Green', color: '#56825e' },
  Defect: { label: '故障机器人', first: 'Blue', color: '#507a9e' },
  Watcher: { label: '观者', first: 'Purple', color: '#8264a6' },
  Regent: { label: '储君', first: '', color: '#b48740' },
  Necrobinder: { label: '亡灵契约师', first: '', color: '#9e5076' },
  Colorless: { label: '无色', first: 'Colorless', color: '#849092' },
};

export type SpireCard = {
  title: string;
  description: string;
  cost: string;
  type: keyof typeof TYPES;
  rarity: keyof typeof RARITIES;
  character: keyof typeof CLASSES;
  edition: '1' | '2';
};

type PartRole = 'background' | 'frame' | 'banner' | 'type' | 'orb';
export const PART_LABELS: Record<PartRole, string> = {
  background: '底图', frame: '外框', banner: '标题条', type: '类型条', orb: '费用球',
};
export function wikiPartUrl(name: string) {
  return WIKI + (WIKI_PART_PATHS[name] ?? '/images/' + encodeURIComponent(name.replaceAll(' ', '_')));
}

export function charactersFor(edition: SpireCard['edition']) {
  return (Object.keys(CLASSES) as SpireCard['character'][]).filter((id) =>
    edition === '1' ? CLASSES[id].first : id !== 'Watcher',
  );
}

export function partNames(card: SpireCard) {
  const second = card.edition === '2';
  const prefix = second ? 'StS2 ' : '';
  const color = second ? card.character : CLASSES[card.character].first;
  const parts: [PartRole, string][] = [
    ['background', prefix + 'Bg' + card.type + color + '.png'],
    ['frame', prefix + 'Frame' + card.type + card.rarity + '.png'],
    ['banner', prefix + 'Banner' + card.rarity + '.png'],
    ['orb', prefix + 'Card' + color + 'Orb.png'],
  ];
  if (second) parts.splice(3, 0, ['type', prefix + 'Type' + card.rarity + '.png']);
  return parts;
}

const cardFonts = {
  body: ['SpireBody', '400', 'SourceHanSansCN-Regular.otf'],
  title: ['SpireTitle', '500', 'SourceHanSansCN-Medium.otf'],
  type: ['SpireType', '700', 'SourceHanSerifCN-Bold.otf'],
  digits: ['SpireDigits', '700', 'digits.woff2'],
} as const;

const fontRequests = new Map<string, Promise<void>>();

function loadFont(role: keyof typeof cardFonts, full = false) {
  const [family, weight, original] = cardFonts[role];
  const file = full ? original : role + '.woff2';
  const pending = fontRequests.get(file);
  if (pending) return pending;
  const url = import.meta.env.BASE_URL + 'fonts/spire/' + file;
  const face = new FontFace(family + (full ? 'Full' : ''), 'url("' + url + '")', {
    weight,
    unicodeRange: role === 'digits' ? 'U+0030-0039' : 'U+0-10FFFF',
  });
  const request = face.load().then(font => { document.fonts.add(font); }).catch(error => {
    fontRequests.delete(file);
    throw error;
  });
  fontRequests.set(file, request);
  return request;
}

export function needsFullFont(role: keyof typeof glyphs, text: string) {
  return Array.from(text).some(char => !glyphs[role].includes(char) && !/\s/.test(char));
}

export function loadSpireFonts(fullTitle: boolean, fullBody: boolean) {
  const requests = [loadFont('title'), loadFont('body'), loadFont('type'), loadFont('digits')];
  if (fullTitle) requests.push(loadFont('title', true));
  if (fullBody) requests.push(loadFont('body', true));
  return Promise.all(requests);
}

function cardFont(role: keyof typeof cardFonts, size: number) {
  const [family, weight] = cardFonts[role];
  const fallback = role === 'type' || role === 'digits' ? 'serif' : 'sans-serif';
  const stack = role === 'digits' ? 'SpireDigits, SpireTitle, SpireTitleFull' : 'SpireDigits, ' + family + ', ' + family + 'Full';
  return weight + ' ' + size + 'px ' + stack + ', ' + fallback;
}

// Canvas middle uses the font metrics, which differ for Chinese glyphs and serif digits.
function centeredBaseline(ctx: CanvasRenderingContext2D, value: string, center: number) {
  const metrics = ctx.measureText(value);
  return center + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
}

function drawText(
  ctx: CanvasRenderingContext2D, value: string, x: number, y: number,
  width: number, size: number, color: string, role: keyof typeof cardFonts, first = false,
) {
  ctx.save();
  ctx.font = cardFont(role, size);
  y = centeredBaseline(ctx, value, y);
  ctx.fillStyle = color;
  const cost = role === 'digits';
  ctx.strokeStyle = first ? (cost ? '#302b24' : '#494640') : '#1a1514';
  ctx.lineWidth = first ? (cost ? 6 : 4) : (cost ? 9 : 7);
  ctx.lineJoin = 'round';
  if (first) {
    ctx.shadowColor = cost ? 'rgba(0,0,0,0.58)' : 'rgba(0,0,0,0.45)';
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = cost ? 2 : 2.5;
    ctx.shadowBlur = 0;
  }
  if (!first) {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowOffsetY = 4;
    ctx.shadowBlur = 4;
  }
  ctx.strokeText(value, x, y, width);
  ctx.shadowColor = 'transparent';
  ctx.fillText(value, x, y, width);
  ctx.restore();
}

function drawDescription(ctx: CanvasRenderingContext2D, value: string, body: SpireLayout['body'], first: boolean) {
  const { scale, minSize, lineHeight } = body;
  ctx.scale(scale, scale);
  const x = body.x / scale;
  const width = body.width / scale;
  const height = body.height / scale;
  let size = body.size;
  let lines: string[] = [];
  for (; size >= minSize; size--) {
    ctx.font = cardFont('body', size);
    lines = value.split('\n').flatMap((paragraph) => {
      const wrapped: string[] = [];
      let line = '';
      for (const token of paragraph.match(/[a-z0-9_-]+|./giu) ?? []) {
        if (line && ctx.measureText(line + token).width > width) {
          wrapped.push(line.trimEnd());
          line = '';
        }
        if (line || token.trim()) line += token;
      }
      return [...wrapped, line.trimEnd()];
    });
    if (lines.length * size * lineHeight <= height || size === minSize) break;
  }
  const y = centeredBaseline(ctx, '国Ag', body.y / scale);
  const step = Math.min(size * lineHeight, height / Math.max(1, lines.length));
  ctx.fillStyle = '#fff4dd';
  if (first) {
    ctx.strokeStyle = '#392823';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    ctx.shadowBlur = 0;
  }
  lines.forEach((line, index) => {
    const baseline = y + (index - (lines.length - 1) / 2) * step;
    if (first) {
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.strokeText(line, x, baseline, width);
      ctx.shadowColor = 'transparent';
    }
    ctx.fillText(line, x, baseline, width);
  });
}

function drawArt(ctx: CanvasRenderingContext2D, image: HTMLImageElement | undefined, box: SpireLayout['art'], color: string) {
  const { x, y, width, height } = box;
  if (image) {
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    ctx.drawImage(image, (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2,
      sourceWidth, sourceHeight, x, y, width, height);
    return;
  }
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
  gradient.addColorStop(0, '#211820');
  gradient.addColorStop(1, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, height);
}

export function paintSpireCard(
  canvas: HTMLCanvasElement, card: SpireCard, art: HTMLImageElement | undefined,
  images?: Partial<Record<PartRole, HTMLImageElement>>,
  typeLabel = TYPES[card.type],
) {
  const first = card.edition === '1';
  const { width, height, art: artBox, title, cost, type, body } = spireLayouts[card.edition];
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const color = CLASSES[card.character].color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (images) {
    const drawLayer = (role: PartRole, offsetY = 0) => {
      const image = images[role];
      if (image) ctx.drawImage(image, 0, offsetY, width, height);
    };
    if (first) drawLayer('background');
    drawArt(ctx, art, artBox, color);
    if (!first) drawLayer('background');
    drawLayer('frame');
    drawLayer('banner');
    drawLayer('type');
    drawLayer('orb');
    drawText(ctx, card.title, title.x, title.y, title.width, title.size, '#fff4dd', 'title', first);
    drawText(ctx, card.cost, cost.x, cost.y, cost.width, cost.size, '#fff4dd', 'digits', first);
    ctx.font = cardFont('type', type.size);
    ctx.fillStyle = type.color;
    ctx.fillText(typeLabel, type.x, centeredBaseline(ctx, typeLabel, type.y), type.width);
    ctx.save();
    drawDescription(ctx, card.description, body, first);
    ctx.restore();
    return;
  }

  // Keep the original artwork uncropped while layers load or are disabled.
  if (art) {
    canvas.width = art.naturalWidth;
    canvas.height = art.naturalHeight;
    ctx.drawImage(art, 0, 0);
  }
}
