import { preload } from 'react-dom';
import { LightingPicker } from './Lighting';
import type { StandStyle } from '../data/standStyles';
import { GifButton } from './CardGif';
import { useCallback, useRef, useState } from 'react';
import { Download, RotateCcw, Minus, Plus } from 'lucide-react';
import CardViewer from './CardViewer';
import { useDragRotation } from '../hooks/useDragRotation';
import { PRESETS } from '../data/cardPresets';
import { asset } from '../data/cardAssets';
import { getCardSize } from '../data/cardSize';
import StudioStage from './StudioStage';
import SceneLoader from './SceneLoader';
import { useLocale } from '../i18n';
import SpireLibrary from './SpireLibrary';
import {
  CARD_PARTS_PAGE,
  CLASSES,
  PART_LABELS,
  RARITIES,
  TYPES,
  charactersFor,
  wikiPartUrl,
  type SpireCard,
} from '../data/spireCards';
import { layerUrls } from '../data/spireLibrary';
import { useSpireCardEditor } from '../hooks/useSpireCardEditor';
import './spire-card-editor.css';

export default function SpireCardEditor() {
  const [revision, setRevision] = useState(0);
  return <SpireWorkspace key={revision} reset={() => setRevision((value) => value + 1)} />;
}

function SpireWorkspace({ reset }: { reset: () => void }) {
  const { t } = useLocale();
  const editor = useSpireCardEditor();
  const hostRef = useRef<HTMLDivElement>(null);
  const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [stand, setStand] = useState<StandStyle>('shadow');
  const toggleFlip = useCallback(() => setFlipped(value => !value), []);
  const drag = useDragRotation({ hostRef, mouseHover: true, onTouchTap: toggleFlip });
  const {
    face,
    canvasRef,
    card,
    changeDeck,
    art,
    usingLayers,
    setUsingLayers,
    localParts,
    parts,
    missingLocal,
    ready,
    loadingArt,
    fontError,
    imageError,
    setImageError,
    status,
    setStatus,
    exporting,
    chooseArtwork,
    uploadArtwork,
    uploadParts,
    removeArtwork,
    updateCard,
    exportCard,
  } = editor;

  const backUrl = asset(`cards/front/sts${card.edition}/back/default.png`);
  const loadingLayers = usingLayers && !ready && !imageError && !fontError;
  const loadingLabel = loadingArt ? t('正在加载插画') : t('正在加载卡牌图层…');
  if (usingLayers) preload(backUrl, { as: 'image', crossOrigin: 'anonymous' });

  function changeEdition(edition: SpireCard['edition']) {
    changeDeck(edition, charactersFor(edition).includes(card.character) ? card.character : 'Ironclad');
  }

  return (
    <main className="spire-editor">
      <div className="spire-editor__layout studio-layout">
        <StudioStage sidebar={sidebar} title="卡牌预览" stand={face ? stand : 'none'} onStandChange={face ? setStand : undefined}
          flipped={flipped} onFlip={face ? toggleFlip : undefined}>
          <section className="scene-host studio-stage" aria-label={t('卡牌预览') + ' ' + card.title}>
            <div ref={hostRef} className="card-render-surface" hidden={!face}>
              {face && (
                <CardViewer
                  flipped={flipped}
                  onRequestFlip={toggleFlip}
                  drag={drag}
                  preset={PRESETS.normal}
                  intensity={{ foilScale: 1, speedScale: 1 }}
                  frontUrl={face.texture}
                  loadingLabel={loadingArt || loadingLayers ? loadingLabel : undefined}
                  backUrl={backUrl}
                  backWidthScale={0.95}
                  cardSize={{ ...getCardSize(face.surface.width / face.surface.height, 1), outline: face.outline }}
                  cornerRadius={0}
                  exterior={false}
                  stand={stand}
                  wallpaperIdleMotion={false}
                />
              )}
            </div>
            <div className="spire-editor__stage" hidden={!!face}>
              <SceneLoader active={loadingArt || loadingLayers} label={loadingLabel} />
              {!art && !loadingArt && !usingLayers && <span>{t('请选择插画')}</span>}
              {!art && !loadingArt && usingLayers && imageError && <span>{t('请导入缺失的图层')}</span>}
              <canvas
                hidden={!art && (!usingLayers || !ready)}
                ref={canvasRef}
                role="img"
                aria-label={t('卡牌预览') + ' ' + card.title}
              />
            </div>
          </section>
        </StudioStage>

        <section className="studio-panel">
          <h1 className="spire-heading">
            {t('卡牌编辑')}
            <button
              className="reset-editor"
              disabled={exporting}
              onClick={() => {
                if (window.confirm(t('重置卡牌并清除本次导入的素材？'))) reset();
              }}
            >
              <RotateCcw />
              {t('重置')}
            </button>
          </h1>
          <LightingPicker />
          <div className="stage-controls" ref={setSidebar} />

          <details open className="studio-section">
            <summary>{t('基础设置')}</summary>
            <fieldset className="spire-editor__fields">
              <label>
                {t('版本')}
                <select
                  value={card.edition}
                  onChange={(event) => changeEdition(event.target.value as SpireCard['edition'])}
                >
                  <option value="1">{t('杀戮尖塔 1')}</option>
                  <option value="2">{t('杀戮尖塔 2')}</option>
                </select>
              </label>
              <label>
                {t('角色')}
                <select
                  value={card.character}
                  onChange={(event) => changeDeck(card.edition, event.target.value as SpireCard['character'])}
                >
                  {charactersFor(card.edition).map((id) => (
                    <option key={id} value={id}>
                      {
                        {
                          Ironclad: t('红色'),
                          Silent: t('绿色'),
                          Defect: t('蓝色'),
                          Watcher: t('紫色'),
                          Regent: t('金色'),
                          Necrobinder: t('粉色'),
                          Colorless: t('无色'),
                        }[id]
                      }
                      {id !== 'Colorless' && ' · ' + t(CLASSES[id].label)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('卡名')}
                <input
                  value={card.title}
                  maxLength={30}
                  onChange={(event) => updateCard('title', event.target.value)}
                />
              </label>
              <div className="cost-field">
                <label htmlFor="spire-cost">{t('能量费用')}</label>
                <div>
                  <button
                    title={t('减少费用')}
                    onClick={() => updateCard('cost', String(Math.max(0, (Number(card.cost) || 0) - 1)))}
                  >
                    <Minus />
                  </button>
                  <input
                    id="spire-cost"
                    value={card.cost}
                    maxLength={3}
                    placeholder={t('0 或 X')}
                    onChange={(event) => updateCard('cost', event.target.value)}
                  />
                  <button
                    title={t('增加费用')}
                    onClick={() => updateCard('cost', String(Math.min(999, (Number(card.cost) || 0) + 1)))}
                  >
                    <Plus />
                  </button>
                </div>
              </div>
              <label>
                {t('类型')}
                <select
                  value={card.type}
                  onChange={(event) => updateCard('type', event.target.value as SpireCard['type'])}
                >
                  {Object.entries(TYPES).map(([id, label]) => (
                    <option key={id} value={id}>
                      {t(label)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('稀有度')}
                <select
                  value={card.rarity}
                  onChange={(event) => updateCard('rarity', event.target.value as SpireCard['rarity'])}
                >
                  {Object.entries(RARITIES).map(([id, label]) => (
                    <option key={id} value={id}>
                      {t(label)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="spire-editor__full">
                {t('效果描述')}
                <textarea
                  value={card.description}
                  maxLength={160}
                  rows={2}
                  onChange={(event) => updateCard('description', event.target.value)}
                />
              </label>
            </fieldset>
          </details>
          <SpireLibrary
            key={card.edition + card.character}
            card={card}
            selected={art?.name}
            choose={chooseArtwork}
            upload={uploadArtwork}
          />

          <fieldset className="spire-editor__assets">
            <legend>{t('插画与图层')}</legend>
            <div className="spire-editor__actions">
              {art && (
                <button type="button" onClick={removeArtwork}>
                  {t('移除插画')}
                </button>
              )}
              {art && (
                <span className="spire-editor__filename" title={art.name}>
                  {art.name}
                </span>
              )}
            </div>
            <div className="spire-editor__actions">
              <button
                type="button"
                onClick={() => {
                  setUsingLayers(!usingLayers);
                  setImageError(false);
                  setStatus('');
                }}
              >
                {usingLayers ? t('仅显示插画') : t('自动匹配图层')}
              </button>
              <a href={CARD_PARTS_PAGE} target="_blank" rel="noreferrer">
                {t('Wiki 素材页 ↗')}
              </a>
            </div>
            <details open={missingLocal.length > 0 || imageError || undefined}>
              <summary>{t('查看图层 / 导入 PNG')}</summary>
              {missingLocal.length > 0 && (
                <p>{t('在线图层可预览。导出时，请打开下方链接保存原图，再一次选中对应的 PNG 导入。')}</p>
              )}
              {!usingLayers && <p>{t('当前仅显示插画。点击“自动匹配图层”恢复卡牌预览。')}</p>}
              {usingLayers && imageError && (
                <p role="alert">{t('部分图层无法在线读取，请导入列表中的本地图层。')}</p>
              )}
              <ul className="spire-editor__parts">
                {parts.map(([role, name]) => (
                  <li key={role}>
                    <span>{t(PART_LABELS[role])}</span>
                    <a href={wikiPartUrl(name)} target="_blank" rel="noreferrer">
                      {name}
                    </a>
                    {(localParts[name] || layerUrls.has(name)) && (
                      <span className="spire-editor__local">{localParts[name] ? t('已导入') : t('素材库')}</span>
                    )}
                  </li>
                ))}
              </ul>
              <label className="spire-editor__upload">
                {t('选择 PNG 文件')}
                <input
                  type="file"
                  accept="image/png,.png"
                  multiple
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []);
                    if (files.length) void uploadParts(files);
                    event.target.value = '';
                  }}
                />
              </label>
            </details>
          </fieldset>

          <footer className="spire-footer">
            <GifButton className="spire-editor__export" disabled={!face || !ready || missingLocal.length > 0} />
            <button
              className="spire-editor__export"
              type="button"
              onClick={exportCard}
              disabled={exporting || !ready || missingLocal.length > 0}
            >
              <Download />
              {exporting ? t('正在导出…') : t('导出 PNG')}
            </button>
            {usingLayers && fontError && <p role="alert">{t('卡牌字体加载失败，请刷新页面重试。')}</p>}
            {status && (
              <p className="spire-editor__status" role="status">
                {status}
              </p>
            )}
          </footer>
        </section>
      </div>
    </main>
  );
}
