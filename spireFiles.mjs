import { readdirSync } from 'node:fs';

export const spireFiles = ['sts1', 'sts2'].flatMap(dir =>
  readdirSync('public/cards/front/' + dir, { recursive: true })
    .filter(file => file.endsWith('.png'))
    .map(file => dir + '/' + file.replaceAll('\\', '/'))
);
