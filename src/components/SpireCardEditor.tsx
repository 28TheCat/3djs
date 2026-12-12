import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CARD_PARTS_PAGE, CLASSES, PART_LABELS, RARITIES, TYPES,
  charactersFor, paintSpireCard, partNames, readLocalImage, wikiPartUrl, type SpireCard,
} from '../data/spireCards';
import './spire-card-editor.css';

const DEFAULT_CARD: SpireCard = {
  title: '余烬回响',
  description: '造成 7 点伤害。\n若本回合已打出技能牌，抽 1 张牌。',
  cost: '1',
  type: 'Attack',
  rarity: 'Common',
  character: 'Ironclad',
  edition: '2',
};

type LocalParts = Record<string, HTMLImageElement>;

export default function SpireCardEditor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const artRequest = useRef(0);
  const [card, setCard] = useState(DEFAULT_CARD);
  const [art, setArt] = useState<{ name: string; image: HTMLImageElement }>();
  const [usingWiki, setUsingWiki] = useState(false);
  const [localParts, setLocalParts] = useState<LocalParts>({});
  const [remoteParts, setRemoteParts] = useState<LocalParts>({});
  const [imageError, setImageError] = useState(false);
  const [status, setStatus] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    const image = new Image();
    image.src = `${import.meta.env.BASE_URL}cards/front/isaac-rebirth-steam-cards/09-IX-the-hermit.png`;
    image.decode().then(() => {
      if (active) setArt({ name: '09-IX-the-hermit.png', image });
    }).catch(() => {
      // Keep the editor usable if the default artwork cannot be loaded.
    });
    return () => { active = false; };
  }, []);

  const parts = useMemo(() => partNames(card), [card.edition, card.type, card.rarity, card.character]);
  const missingLocal = usingWiki ? parts.filter(([, name]) => !localParts[name]) : [];
  const visibleParts = usingWiki ? parts.filter(([, name]) => localParts[name] || remoteParts[name]) : [];
  const ready = !usingWiki || visibleParts.length === parts.length;

  useEffect(() => {
    if (!usingWiki) return;
    let current = true;
    const unloaded = parts.filter(([, name]) => !localParts[name]);
    Promise.allSettled(unloaded.map(async ([, name]) => {
      const image = new Image();
      image.referrerPolicy = 'no-referrer';
      image.src = wikiPartUrl(name);
      await image.decode();
      return [name, image] as const;
    })).then((results) => {
      if (!current) return;
      setRemoteParts(Object.fromEntries(results.flatMap((result) =>
        result.status === 'fulfilled' ? [result.value] : [],
      )));
      setImageError(results.some((result) => result.status === 'rejected'));
    });
    return () => { current = false; };
  }, [usingWiki, parts, localParts]);

  useEffect(() => {
    if (!canvas.current) return;
    const images = usingWiki && parts.every(([, name]) => localParts[name] || remoteParts[name])
      ? Object.fromEntries(parts.map(([role, name]) => [role, localParts[name] ?? remoteParts[name]]))
      : undefined;
    paintSpireCard(canvas.current, card, art?.image, images);
  }, [card, art, usingWiki, parts, localParts, remoteParts]);

  function updateCard<K extends keyof SpireCard>(key: K, value: SpireCard[K]) {
    setCard((previous) => ({ ...previous, [key]: value }));
    setStatus('');
  }

  async function uploadArt(file: File) {
    const request = ++artRequest.current;
    try {
      const image = await readLocalImage(file);
      if (request !== artRequest.current) return;
      setArt({ name: file.name, image });
      setStatus('');
    } catch {
      if (request === artRequest.current) setStatus('无法读取插画，请选择 PNG、JPEG 或 WebP。');
    }
  }

  async function uploadParts(files: File[]) {
    const expected = new Map(parts.map(([, name]) => [name.replaceAll(' ', '_').toLowerCase(), name]));
    const results = await Promise.allSettled(files.map(async (file) => {
      const name = expected.get(file.name.replaceAll(' ', '_').toLowerCase());
      if (!name) throw new Error('Unmatched filename');
      const image = await readLocalImage(file);
      const dimensions = card.edition === '1' ? [512, 512] : [750, 960];
      if (image.naturalWidth !== dimensions[0] || image.naturalHeight !== dimensions[1]) {
        throw new Error('Unexpected layer size');
      }
      return [name, image] as const;
    }));
    const loaded = results.flatMap((result) => result.status === 'fulfilled' ? [result.value] : []);
    if (loaded.length) {
      setLocalParts((previous) => ({ ...previous, ...Object.fromEntries(loaded) }));
      setUsingWiki(true);
    }
    setStatus(loaded.length === files.length ? '已导入 ' + loaded.length + ' 个图层。'
      : '已导入 ' + loaded.length + ' 个图层。请使用列表中同名、原尺寸的 PNG。');
  }

  function exportPng() {
    if (!canvas.current || !ready || missingLocal.length) return;
    setExporting(true);
    try {
      canvas.current.toBlob((blob) => {
        setExporting(false);
        if (!blob) {
          setStatus('PNG 导出失败，请重试。');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = (card.title.trim().replace(/[\\/:*?"<>|]/g, '_') || '杀戮尖塔自制卡') + '.png';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus('已导出 PNG。');
      }, 'image/png');
    } catch {
      setExporting(false);
      setStatus('PNG 导出失败，请检查是否已导入本地图层。');
    }
  }

  return (
    <main className="spire-editor">
      <div className="spire-editor__layout studio-layout">
        <section className="spire-editor__stage studio-stage" aria-label="卡牌预览">
          <div className="spire-editor__stage-label">卡牌预览</div>
          <canvas ref={canvas} role="img" aria-label={'卡牌预览 ' + card.title} />
        </section>
        <section className="studio-panel">
          <h1>杀戮尖塔卡片制作</h1>
          <fieldset className="spire-editor__fields">
            <legend>卡牌设定</legend>
            <label className="spire-editor__full">卡名
              <input value={card.title} maxLength={30} onChange={(event) => updateCard('title', event.target.value)} />
            </label>
            <label>版本
              <select value={card.edition} onChange={(event) => {
                const edition = event.target.value as SpireCard['edition'];
                const characters = charactersFor(edition);
                setCard({
                  ...card, edition,
                  character: characters.includes(card.character) ? card.character : 'Ironclad',
                });
                setStatus('');
              }}>
                <option value="1">杀戮尖塔 1</option>
                <option value="2">杀戮尖塔 2</option>
              </select>
            </label>
            <label>角色
              <select value={card.character} onChange={(event) => updateCard('character', event.target.value as SpireCard['character'])}>
                {charactersFor(card.edition).map((id) => <option key={id} value={id}>{CLASSES[id].label}</option>)}
              </select>
            </label>
            <label>类型
              <select value={card.type} onChange={(event) => updateCard('type', event.target.value as SpireCard['type'])}>
                {Object.entries(TYPES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label>稀有度
              <select value={card.rarity} onChange={(event) => updateCard('rarity', event.target.value as SpireCard['rarity'])}>
                {Object.entries(RARITIES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label>能量费用
              <input value={card.cost} maxLength={3} placeholder="0 或 X" onChange={(event) => updateCard('cost', event.target.value)} />
            </label>
            <label className="spire-editor__full">效果描述
              <textarea value={card.description} maxLength={160} rows={3} onChange={(event) => updateCard('description', event.target.value)} />
            </label>
          </fieldset>

          <fieldset className="spire-editor__assets">
            <legend>插画与图层</legend>
            <div className="spire-editor__actions">
              <label className="spire-editor__upload">上传插画
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadArt(file);
                  event.target.value = '';
                }} />
              </label>
              {art && <button type="button" onClick={() => {
                artRequest.current++;
                setArt(undefined);
              }}>移除插画</button>}
              {art && <span className="spire-editor__filename" title={art.name}>{art.name}</span>}
            </div>
            <div className="spire-editor__actions">
              <button type="button" onClick={() => {
                setUsingWiki(!usingWiki);
                setImageError(false);
                setStatus('');
              }}>{usingWiki ? '使用内置卡框' : '预览 Wiki 图层'}</button>
              <a href={CARD_PARTS_PAGE} target="_blank" rel="noreferrer">Wiki 素材页 ↗</a>
            </div>
            <details open={usingWiki || undefined}>
              <summary>导入本地 PNG 图层</summary>
              {missingLocal.length > 0 && <p>在线图层可预览。导出时，请打开下方链接保存原图，再一次选中对应的 PNG 导入。</p>}
              {!usingWiki && <p>按当前卡牌设定选择列表中的同名、原尺寸 PNG。</p>}
              {usingWiki && !ready && <p role="status">
                {imageError ? '部分图层无法在线读取，请导入列表中的本地图层。' : '正在加载卡牌图层…'}
              </p>}
              <ul className="spire-editor__parts">
                {parts.map(([role, name]) => (
                  <li key={role}>
                    <span>{PART_LABELS[role]}</span>
                    <a href={wikiPartUrl(name)} target="_blank" rel="noreferrer">{name}</a>
                    {localParts[name] && <span className="spire-editor__local">已导入</span>}
                  </li>
                ))}
              </ul>
              <label className="spire-editor__upload">选择 PNG 文件
                <input type="file" accept="image/png,.png" multiple onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  if (files.length) void uploadParts(files);
                  event.target.value = '';
                }} />
              </label>
            </details>
          </fieldset>

          <button className="spire-editor__export" type="button" onClick={exportPng} disabled={exporting || !ready || missingLocal.length > 0}>
            {exporting ? '正在导出…' : '导出 PNG'}
          </button>
          {status && <p className="spire-editor__status" role="status">{status}</p>}
        </section>
      </div>
    </main>
  );
}
