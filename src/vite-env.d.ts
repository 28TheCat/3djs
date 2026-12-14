/// <reference types="vite/client" />

declare module 'virtual:wallpaper-runtime' {
  const script: string;
  export default script;
}

declare module '*.css';
declare module 'virtual:spire-decks' {
  type Deck = {
    entries: [string, string?, number?][];
    cards: Record<string, {
      title?: string; enTitle?: string; description?: string; enDescription?: string;
      cost?: string; rarity?: string; type?: string;
    } | undefined>;
  };
  const decks: Record<string, () => Promise<{ default: Deck }>>;
  export default decks;
}
declare module '*.glsl' {
  const value: string;
  export default value;
}
