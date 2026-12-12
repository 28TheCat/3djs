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

export function readLocalImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    image.decode().then(() => resolve(image), reject).finally(() => URL.revokeObjectURL(url));
  });
}

const FONT = '"Segoe UI", "Microsoft YaHei", sans-serif';
const RARITY_COLORS = { Common: '#c3c2b1', Uncommon: '#a2c3d6', Rare: '#edc273' };

function drawText(
  ctx: CanvasRenderingContext2D, value: string, x: number, y: number,
  width: number, size: number, color: string, stroke = false,
) {
  ctx.font = '700 ' + size + 'px ' + FONT;
  ctx.fillStyle = color;
  if (stroke) {
    ctx.strokeStyle = '#1a1514';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(value, x, y, width);
  }
  ctx.fillText(value, x, y, width);
}

function drawDescription(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, width: number, height: number) {
  let size = 29;
  let lines: string[] = [];
  for (; size >= 12; size--) {
    ctx.font = size + 'px ' + FONT;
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
    if (lines.length * size * 1.35 <= height) break;
  }
  const step = Math.min(size * 1.35, height / Math.max(1, lines.length));
  ctx.fillStyle = '#fff4dd';
  lines.forEach((line, index) => ctx.fillText(line, x, y + (index - (lines.length - 1) / 2) * step, width));
}

function drawArt(ctx: CanvasRenderingContext2D, image: HTMLImageElement | undefined, box: number[], color: string) {
  const [x, y, width, height] = box;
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
) {
  const first = !!images && card.edition === '1';
  const width = first ? 512 : 750;
  const height = first ? 512 : 960;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const color = CLASSES[card.character].color;
  const trim = RARITY_COLORS[card.rarity];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (images) {
    const drawLayer = (role: PartRole, offsetY = 0) => {
      const image = images[role];
      if (image) ctx.drawImage(image, 0, offsetY, width, height);
    };
    if (first) {
      drawLayer('background');
      drawArt(ctx, art, [133, 94, 244, 183], color);
    } else {
      drawArt(ctx, art, [132, 145, 488, 370], color);
      drawLayer('background');
    }
    drawLayer('frame');
    drawLayer('banner', first ? 7 : 0);
    drawLayer('type');
    drawLayer('orb', first ? 4 : 0);
    const positions = first
      ? { title: 64, cost: [105, 60], type: 288, text: 364, width: 215, height: 94, scale: 0.57 }
      : { title: 110, cost: [87, 93], type: 580, text: 730, width: 430, height: 220, scale: 1 };
    const { title, cost, type, text, scale } = positions;
    drawText(ctx, card.title, width / 2, title, positions.width, 43 * scale, '#fff4dd', true);
    drawText(ctx, card.cost, cost[0], cost[1], 68 * scale, 52 * scale, '#fff4dd', true);
    drawText(ctx, TYPES[card.type], width / 2, type, 175 * scale, 24 * scale, '#fff4dd', true);
    ctx.save();
    if (first) ctx.scale(scale, scale);
    drawDescription(ctx, card.description, width / 2 / scale, text / scale,
      positions.width / scale, positions.height / scale);
    ctx.restore();
    return;
  }

  const body = ctx.createLinearGradient(0, 40, 0, 912);
  body.addColorStop(0, color);
  body.addColorStop(0.62, '#2b2429');
  body.addColorStop(1, '#171319');
  ctx.beginPath();
  ctx.roundRect(38, 30, 674, 900, 48);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = trim;
  ctx.stroke();
  drawArt(ctx, art, [73, 170, 604, 413], color);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.strokeRect(73, 170, 604, 413);
  ctx.fillStyle = '#19151a';
  ctx.beginPath();
  ctx.arc(123, 106, 41, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawText(ctx, card.cost, 123, 106, 58, 42, '#fff4dd');
  drawText(ctx, card.title, 409, 106, 440, 52, '#fff4dd');
  drawText(ctx, TYPES[card.type] + '  ·  ' + RARITIES[card.rarity], 375, 638, 500, 27, trim);
  drawDescription(ctx, card.description, 375, 762, 506, 190);
}
