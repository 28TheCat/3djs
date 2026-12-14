import { loadImage } from '../utils/imageIO';
import { exportSpireCard } from '../utils/exportSpireCard';
import { useLocale } from '../i18n';
import { CanvasTexture } from 'three';
import { traceCard } from '../utils/cardSilhouette';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TYPES, charactersFor,
  loadSpireFonts, needsFullFont,
  paintSpireCard,
  partNames,
  type SpireCard,
} from '../data/spireCards';
import { loadDeck, layerUrls, type Artwork } from '../data/spireLibrary';

import { DEFAULT_SPIRE_CARD, previewImage, strike, loadPart } from '../data/spirePreview';

type ArtImage = { name: string; image: HTMLImageElement };
type LayerImages = Record<string, HTMLImageElement>;

export function useSpireCardEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const artRequest = useRef(0);
  const { t, locale } = useLocale();
  const [draft, setCard] = useState(DEFAULT_SPIRE_CARD);
  const [selectedInfo, setSelectedInfo] = useState<Artwork['info']>();
  const edited = useRef(new Set<keyof SpireCard>());
  const card = useMemo(() => ({
    ...draft,
    title: edited.current.has('title') ? draft.title : (locale === 'en' ? selectedInfo?.enTitle : selectedInfo?.title) ?? t(draft.title),
    description: edited.current.has('description') ? draft.description : (locale === 'en' ? selectedInfo?.enDescription : selectedInfo?.description) ?? t(draft.description),
  }), [draft, t, locale, selectedInfo]);
  const [art, setArt] = useState<ArtImage>();
  useEffect(() => {
    // Resuming a draft must not replace an uploaded or intentionally removed illustration.
    if (artRequest.current !== 0) return;
    const request = ++artRequest.current;
    previewImage(strike).then((image) => request === artRequest.current && setArt({ name: 'Red-Strike-Art.png', image })).catch(() => undefined);
  }, []);
  const [usingLayers, setUsingLayers] = useState(true);
  const [localParts, setLocalParts] = useState<LayerImages>({});
  const [remoteParts, setRemoteParts] = useState<LayerImages>({});
  const [imageError, setImageError] = useState(false);
  const [message, setStatus] = useState<string | { count: number; partial: boolean }>('');
  const status = typeof message === 'string' ? t(message)
    : t('已导入 {count} 个图层。').replace('{count}', String(message.count))
      + (message.partial ? t('请使用列表中同名、原尺寸的 PNG。') : '');
  const [loadingArt, setLoadingArt] = useState(false);
  const [exporting, setExporting] = useState(false);

  const parts = useMemo(() => partNames(card), [card.edition, card.type, card.rarity, card.character]);
  const missingLocal = usingLayers
    ? parts.filter(([, name]) => !localParts[name] && !layerUrls.has(name))
    : [];
  const loadedParts = usingLayers
    ? parts.filter(([, name]) => localParts[name] || remoteParts[name])
    : [];
  const fullTitle = needsFullFont('title', card.title + card.cost);
  const fullBody = needsFullFont('body', card.description);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [fontError, setFontError] = useState(false);
  useEffect(() => {
    let active = true;
    setFontsLoaded(false);
    setFontError(false);
    loadSpireFonts(fullTitle, fullBody).then(() => {
      if (active) setFontsLoaded(true);
    }).catch(() => {
      if (active) setFontError(true);
    });
    return () => { active = false; };
  }, [fullTitle, fullBody]);
  const ready = (!usingLayers || fontsLoaded) && !loadingArt && (usingLayers ? loadedParts.length === parts.length : !!art);

  useEffect(() => {
    if (!usingLayers) return;
    let active = true;
    const unloaded = parts.filter(([, name]) => !localParts[name]);
    Promise.allSettled(unloaded.map(async ([, name]) => {
      const image = await loadPart(name);
      return [name, image] as const;
    })).then((results) => {
      if (!active) return;
      setRemoteParts(Object.fromEntries(results.flatMap((result) =>
        result.status === 'fulfilled' ? [result.value] : [],
      )));
      setImageError(results.some((result) => result.status === 'rejected'));
    });
    return () => { active = false; };
  }, [usingLayers, parts, localParts]);

  // Trim the transparent margins only on the 3D face. Keep room for the cost orb and banner.
  const face = useMemo(() => {
    const first = card.edition === '1';
    const surface = document.createElement('canvas');
    surface.width = first ? 348 : 690;
    surface.height = first ? 454 : 904;
    return { surface, texture: new CanvasTexture(surface), x: first ? 82 : 30, y: first ? 18 : 10 };
  }, [card.edition]);
  useEffect(() => () => face.texture.dispose(), [face]);
  const [silhouette, setSilhouette] = useState<{
    surface: HTMLCanvasElement;
    parts: typeof parts;
    localParts: LayerImages;
    outline: ReturnType<typeof traceCard>;
  }>();
  const outline = silhouette?.parts === parts && silhouette.localParts === localParts
    ? silhouette.outline : undefined;
  const localLayers = missingLocal.length === 0;
  useEffect(() => {
    if (!canvasRef.current) return;
    const images = usingLayers && parts.every(([, name]) => localParts[name] || remoteParts[name])
      ? Object.fromEntries(parts.map(([role, name]) => [role, localParts[name] ?? remoteParts[name]]))
      : undefined;
    paintSpireCard(canvasRef.current, card, art?.image, images, t(TYPES[card.type]));
    // Online wiki layers can taint a canvas and cannot be uploaded to WebGL.
    if (images && localLayers) {
      const ctx = face.surface.getContext('2d')!;
      ctx.clearRect(0, 0, face.surface.width, face.surface.height);
      ctx.drawImage(canvasRef.current, -face.x, -face.y);
      face.texture.needsUpdate = true;
      // Text and artwork edits update the texture without rebuilding the frame.
      if (!outline) setSilhouette({ surface: face.surface, parts, localParts, outline: traceCard(ctx) });
    }
  }, [card, art, usingLayers, parts, localParts, remoteParts, t, fontsLoaded, face, localLayers, outline]);

  function updateCard<K extends keyof SpireCard>(key: K, value: SpireCard[K]) {
    edited.current.add(key);
    setCard((previous) => ({ ...previous, [key]: value }));
    setStatus('');
  }

  async function loadArtwork(name: string, load: () => Promise<HTMLImageElement>, artwork?: Artwork) {
    const request = ++artRequest.current;
    setLoadingArt(true);
    setStatus('');
    try {
      const image = await load();
      if (request !== artRequest.current) return;
      setArt({ name, image });
      if (artwork) {
        const { info } = artwork;
        edited.current.clear();
        setSelectedInfo(info);
        setCard((previous) => ({
          title: info?.title ?? artwork.title,
          description: info?.description ?? '',
          cost: info?.cost ?? '',
          rarity: info?.rarity === 'Rare' || info?.rarity === 'Uncommon' ? info.rarity : 'Common',
          edition: artwork.edition,
          type: artwork.type === 'Attack' || artwork.type === 'Skill' || artwork.type === 'Power'
            ? artwork.type : 'Skill',
          character: artwork.character ?? (
            charactersFor(artwork.edition).includes(previous.character) ? previous.character : 'Colorless'
          ),
        }));
        if (!info || !info.description || !info.enDescription) {
          setStatus(locale === 'en' ? 'Incomplete card data. Fill in missing details manually.' : '卡牌资料不完整，请手动补充缺失内容。');
        } else if (usingLayers && !artwork.character) setStatus('该插画没有对应的角色模板，请自行选择卡框。');
      }
    } catch {
      if (request === artRequest.current) setStatus('插画读取失败，请重新选择。');
    } finally {
      if (request === artRequest.current) setLoadingArt(false);
    }
  }

  function chooseArtwork(item: Artwork) {
    return loadArtwork(item.name, () => previewImage(item.src), item);
  }

  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const autoPick = useRef<number | null>(null);
  useEffect(() => {
    let active = true;
    const request = autoPick.current;
    loadDeck(card.edition, card.character).then(items => {
      if (!active) return;
      setArtworks(items);
      if (request === null || request !== artRequest.current) return;
      autoPick.current = null;
      const pool = items.filter(item => !item.beta);
      const next = pool.find(item => item.type === card.type && item.title === 'Strike')
        ?? pool.find(item => item.type === card.type) ?? pool[0];
      if (next) void chooseArtwork(next);
      else setLoadingArt(false);
    }).catch(() => {
      if (!active) return;
      if (request === artRequest.current) setLoadingArt(false);
      setStatus(t('插画读取失败，请重新选择。'));
    });
    return () => { active = false; };
  }, [card.edition, card.character]);

  function changeDeck(edition: SpireCard['edition'], character: SpireCard['character']) {
    if (edition === card.edition && character === card.character) return;
    removeArtwork();
    autoPick.current = artRequest.current;
    setLoadingArt(true);
    setArtworks([]);
    setCard(previous => ({ ...previous, edition, character }));
  }

  function uploadArtwork(file: File) {
    return loadArtwork(file.name, () => loadImage(file));
  }

  function removeArtwork() {
    artRequest.current++;
    setLoadingArt(false);
    setArt(undefined);
  }

  async function exportCard() {
    if (!canvasRef.current || !ready || missingLocal.length) return;
    setExporting(true);
    try {
      await exportSpireCard(canvasRef.current, card.title.trim() || t('杀戮尖塔自制卡'));
      setStatus('已导出 PNG。');
    } catch {
      setStatus('PNG 导出失败，请检查是否已导入本地图层。');
    } finally {
      setExporting(false);
    }
  }

  async function uploadParts(files: File[]) {
    const expected = new Map(parts.map(([, name]) => [name.replaceAll(' ', '_').toLowerCase(), name]));
    const dimensions = card.edition === '1' ? [512, 512] : [750, 960];
    const results = await Promise.allSettled(files.map(async (file) => {
      const name = expected.get(file.name.replaceAll(' ', '_').toLowerCase());
      if (!name) throw new Error('Unmatched filename');
      const image = await loadImage(file);
      if (image.naturalWidth !== dimensions[0] || image.naturalHeight !== dimensions[1]) {
        throw new Error('Unexpected layer size');
      }
      return [name, image] as const;
    }));
    const loaded = results.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []);
    if (loaded.length) {
      setLocalParts((previous) => ({ ...previous, ...Object.fromEntries(loaded) }));
      setUsingLayers(true);
    }
    setStatus({ count: loaded.length, partial: loaded.length !== files.length });
  }

  // Keep the current WebGL scene mounted while the next frame loads on the same canvas.
  const preview = silhouette?.surface === face.surface ? silhouette.outline : undefined;
  return {
    face: usingLayers && localLayers && !imageError && preview?.shapes.length
      ? { ...face, outline: preview } : null,
    artworks, canvasRef, card, changeDeck, art, usingLayers, setUsingLayers, localParts, remoteParts,
    parts, missingLocal, ready, loadingArt, fontError, imageError, setImageError, status, setStatus,
    exporting, chooseArtwork, uploadArtwork, uploadParts, removeArtwork, updateCard, exportCard,
  };
}



