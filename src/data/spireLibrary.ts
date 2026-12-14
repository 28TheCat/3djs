import decks from 'virtual:spire-decks';
// Sources: nkhoit/spire-archive (STS1), bowans/slay-the-spire-zht-localization
// (STS1 Chinese), bwbear0412/slay_the_spire_2 (STS2 English and Chinese).
import { CLASSES, charactersFor } from './spireCards';

declare const __SPIRE_LAYERS__: string[];

function assetUrl(path: string) {
  return import.meta.env.BASE_URL + 'cards/front/' + path.split('/').map(encodeURIComponent).join('/');
}

export const layerUrls = new Map(
  __SPIRE_LAYERS__
    .map((path) => [path.split('/').pop()!.replaceAll('_', ' '), assetUrl(path)] as const),
);

async function readDeck(key: string) {
  const loader = decks[key];
  if (!loader) return [];
  const { default: { cards: metadata, entries } } = await loader();
  return entries.map(([path, sheet, tile]) => {
    const segments = path.split('/');
    const name = segments.at(-1)!;
    const edition = segments[0] === 'sts2' ? '2' : '1';
    const [group, ...words] = name
      .replace(/^StS2 /, '')
      .replace(/^Beta-/, '')
      .replace(/(-Art)?\.png$/, '')
      .split('-');
    const folderCharacter = segments[3].replace(/^./, (letter) => letter.toUpperCase());
    const character = (Object.keys(CLASSES) as (keyof typeof CLASSES)[]).find((id) => id === folderCharacter);
    const folderLabels: Record<string, string> = {
      Curse: '诅咒', Status: '状态牌', Event: '事件', Quest: '任务', Token: '衍生牌', Other: '其他',
    };
    const label = character ? CLASSES[character].label : folderLabels[folderCharacter] ?? folderCharacter;
    const title = words.join(' ') || group;
    const key = title.toLowerCase().replace(/[^a-z0-9]/g, '');
    const info = metadata[edition + '/' + segments[3].toLowerCase() + '/' + key];
    const folderType = info?.type ?? segments[4];
    const type = folderType === 'Attack' || folderType === 'Skill' || folderType === 'Power' ||
      folderType === 'Curse' || folderType === 'Status' || folderType === 'Quest' || folderType === 'Stance' ? folderType : 'Other';
    return {
      thumbnail: sheet ? {
        src: import.meta.env.BASE_URL + 'spire-thumbs/' + sheet + '.webp',
        position: (Number(tile) % 6 * 20) + '% ' + (Math.floor(Number(tile) / 6) * 100 / 3) + '%',
      } : undefined,
      name,
      edition,
      character: character && charactersFor(edition).includes(character) ? character : undefined,
      label,
      title,
      info,
      type,
      src: assetUrl(path),
      beta: segments[2] === 'beta',
      search: [name, label, info?.title, info?.enTitle].join(' ').toLowerCase(),
    } as const;
  });
}
export type Artwork = Awaited<ReturnType<typeof readDeck>>[number];
const cache = new Map<string, Promise<Artwork[]>>();
export function loadDeck(edition: string, character: string) {
  const key = edition + '/' + character.toLowerCase();
  const cached = cache.get(key);
  if (cached) return cached;
  const pending = readDeck(key).catch(error => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, pending);
  return pending;
}
