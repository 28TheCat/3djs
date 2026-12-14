import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const spireFiles = ['sts1', 'sts2'].flatMap(dir =>
  readdirSync('public/cards/front/' + dir, { recursive: true })
    .filter(file => file.endsWith('.png'))
    .map(file => dir + '/' + file.replaceAll('\\', '/'))
);

// Each dynamic import contains only one character's paths, thumbnail tiles and translations.
export function spireDecks() {
  const prefix = 'virtual:spire-decks';
  const files = ['spireMetadata', 'spireThumbs'].map(name => 'src/data/' + name + '.json');
  const groups = new Map();
  for (const path of spireFiles) {
    const [version, kind, , character] = path.split('/');
    if (kind !== 'artworks') continue;
    const key = version.slice(3) + '/' + character.toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(path);
  }
  let source;
  return {
    name: 'spire-decks',
    watchChange(id) {
      if (files.some(file => id.replaceAll('\\', '/').endsWith(file))) source = undefined;
    },
    resolveId(id) {
      if (id.startsWith(prefix)) return '\0' + id;
    },
    load(id) {
      if (!id.startsWith('\0' + prefix)) return;
      if (id === '\0' + prefix) {
        const loaders = Array.from(groups.keys(), key =>
          JSON.stringify(key) + ': () => import(' + JSON.stringify(prefix + '/' + key) + ')');
        return 'export default {' + loaders.join(',') + '}';
      }
      const key = id.slice(prefix.length + 2);
      const paths = groups.get(key);
      for (const file of files) this.addWatchFile(resolve(file));
      source ??= files.map(file => JSON.parse(readFileSync(file, 'utf8')));
      const [metadata, thumbnails] = source;
      const cards = Object.fromEntries(Object.entries(metadata).filter(([name]) => name.startsWith(key + '/')));
      const entries = paths.map(path => [path, ...(thumbnails[path] ?? [])]);
      return 'export default ' + JSON.stringify({ cards, entries });
    },
  };
}
