import MobilePanelHeading from '@/components/MobilePanelHeading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMaterialShortcut, useEdit, type Print } from '../workbench/edit';
import { Select, SelectItem } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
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

export default function SpireCardEditor() {
  const [revision, setRevision] = useState(0);
  return <SpireWorkspace key={revision} reset={() => setRevision((value) => value + 1)} />;
}

function SpireWorkspace({reset}:{reset:()=>void}) {
  const edit=useEdit();
  const [design,setDesign]=useState<Print>();
  const physical=design?.project;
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
  const [rendered, setRendered] = useState<HTMLCanvasElement>();
  const surface = face?.surface;
  const showModel = useCallback(() => setRendered(surface), [surface]);
  const preparing = !!surface && !design && rendered !== surface;
  const loadingLayers = usingLayers && !ready && !imageError && !fontError;
  const loadingLabel = loadingArt ? t('正在加载插画') : t('正在加载卡牌图层…');
  if (usingLayers) preload(backUrl, { as: 'image', crossOrigin: 'anonymous' });

  function changeEdition(edition: SpireCard['edition']) {
    changeDeck(edition, charactersFor(edition).includes(card.character) ? card.character : 'Ironclad');
  }

  const openEditor = (materials = false)=>{
            const c=face?.surface??canvasRef.current;
            edit({materials, reverse: materials && flipped, front:c?.toDataURL(),back:backUrl,aspect:c?c.width/c.height:undefined,apply:result=>{setDesign(result);setFlipped(false)}});
          };
  useMaterialShortcut(() => openEditor(true), !loadingArt && !loadingLayers);

  return (
    <main className="spire-editor">
      <div className="spire-editor__layout studio-layout">
        <StudioStage sidebar={sidebar} title="卡牌预览" stand={(face||design) ? stand : 'none'} onStandChange={(face||design) ? setStand : undefined}
          flipped={flipped} onFlip={(face||design) ? toggleFlip : undefined}>
          <section className="scene-host studio-stage" aria-label={t('卡牌预览') + ' ' + card.title}>
            <div ref={hostRef} className="card-render-surface" hidden={!face&&!design}
              style={preparing ? { visibility: 'hidden' } : undefined}>
              {(face||design) && (
                <CardViewer
                  onReady={design ? undefined : showModel}
                  flipped={flipped}
                  onRequestFlip={toggleFlip}
                  drag={drag}
                  preset={design ? { ...PRESETS.normal, uniforms: { ...PRESETS.normal.uniforms, coating: design.coating } } : PRESETS.normal}
                  intensity={{ foilScale: 1, speedScale: 1 }}
                  frontUrl={design?.front??face!.texture}
                  loadingLabel={loadingArt || loadingLayers ? loadingLabel : undefined}
                  backUrl={design?.back??backUrl}
                  backWidthScale={design?1:0.95}
                  cardSize={physical?{...getCardSize(physical.width/physical.height,1),depth:physical.depth/physical.width,edge:physical.edge}:{ ...getCardSize(face!.surface.width / face!.surface.height, 1), outline: face!.outline }}
                  cornerRadius={physical?physical.radius/Math.min(physical.width,physical.height):0}
                  exterior={false}
                  stand={stand}
                />
              )}
            </div>
            <div className="spire-editor__stage" hidden={(!!face && !preparing)||!!design}>
              <SceneLoader active={!preparing && (loadingArt || loadingLayers)} label={loadingLabel} />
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
          <MobilePanelHeading title={t('卡牌编辑')} desktop>
            <Button
              className="reset-editor"
              disabled={exporting}
              onClick={() => {
                if (window.confirm(t('重置卡牌并清除本次导入的素材？'))) reset();
              }}
            >
              <RotateCcw />
              {t('重置')}
            </Button>
          </MobilePanelHeading>
          <Button variant="default" className="controls__btn" disabled={loadingArt||loadingLayers} onClick={() => openEditor()}>{t('编辑')}</Button>
          {design&&<Button className="controls__btn" onClick={()=>setDesign(undefined)}>{t('返回原卡')}</Button>}
          <LightingPicker />
          <div className="stage-controls" ref={setSidebar} />

          <Collapsible defaultOpen className="studio-section">
            <CollapsibleTrigger className="section-trigger flex w-full cursor-pointer items-center justify-start border-none bg-transparent px-0 text-left text-studio-text">{t('基础设置')}</CollapsibleTrigger>
      <CollapsibleContent>
            <fieldset className="spire-editor__fields">
              <Label>
                {t('版本')}
                <Select
                  value={card.edition}
                  onValueChange={next => changeEdition(next as SpireCard['edition'])}
                >
                  <SelectItem value="1">{t('杀戮尖塔 1')}</SelectItem>
                  <SelectItem value="2">{t('杀戮尖塔 2')}</SelectItem>
                </Select>
              </Label>
              <Label>
                {t('角色')}
                <Select
                  value={card.character}
                  onValueChange={next => changeDeck(card.edition, next as SpireCard['character'])}
                >
                  {charactersFor(card.edition).map((id) => (
                    <SelectItem key={id} value={id}>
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
                    </SelectItem>
                  ))}
                </Select>
              </Label>
              <Label>
                {t('卡名')}
                <Input
                  value={card.title}
                  maxLength={30}
                  onChange={(event) => updateCard('title', event.target.value)}
                />
              </Label>
              <div className="cost-field">
                <Label htmlFor="spire-cost">{t('能量费用')}</Label>
                <div>
                  <Button size="icon"
                    title={t('减少费用')}
                    onClick={() => updateCard('cost', String(Math.max(0, (Number(card.cost) || 0) - 1)))}
                  >
                    <Minus />
                  </Button>
                  <Input
                    id="spire-cost"
                    value={card.cost}
                    maxLength={3}
                    placeholder={t('0 或 X')}
                    onChange={(event) => updateCard('cost', event.target.value)}
                  />
                  <Button size="icon"
                    title={t('增加费用')}
                    onClick={() => updateCard('cost', String(Math.min(999, (Number(card.cost) || 0) + 1)))}
                  >
                    <Plus />
                  </Button>
                </div>
              </div>
              <Label>
                {t('类型')}
                <Select
                  value={card.type}
                  onValueChange={next => updateCard('type', next as SpireCard['type'])}
                >
                  {Object.entries(TYPES).map(([id, label]) => (
                    <SelectItem key={id} value={id}>
                      {t(label)}
                    </SelectItem>
                  ))}
                </Select>
              </Label>
              <Label>
                {t('稀有度')}
                <Select
                  value={card.rarity}
                  onValueChange={next => updateCard('rarity', next as SpireCard['rarity'])}
                >
                  {Object.entries(RARITIES).map(([id, label]) => (
                    <SelectItem key={id} value={id}>
                      {t(label)}
                    </SelectItem>
                  ))}
                </Select>
              </Label>

              <Label className="spire-editor__full">
                {t('效果描述')}
                <Textarea
                  value={card.description}
                  maxLength={160}
                  rows={2}
                  onChange={(event) => updateCard('description', event.target.value)}
                />
              </Label>
            </fieldset>
          </CollapsibleContent></Collapsible>
          <SpireLibrary
            artworks={editor.artworks}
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
                <Button type="button" onClick={removeArtwork}>
                  {t('移除插画')}
                </Button>
              )}
              {art && (
                <span className="spire-editor__filename" title={art.name}>
                  {art.name}
                </span>
              )}
            </div>
            <div className="spire-editor__actions">
              <Button
                type="button"
                onClick={() => {
                  setUsingLayers(!usingLayers);
                  setImageError(false);
                  setStatus('');
                }}
              >
                {usingLayers ? t('仅显示插画') : t('自动匹配图层')}
              </Button>
              <Button asChild variant="link" size="compact"><a href={CARD_PARTS_PAGE} target="_blank" rel="noreferrer">
                {t('Wiki 素材页 ↗')}
              </a></Button>
            </div>
            <Collapsible key={String(!!(missingLocal.length || imageError))} defaultOpen={!!(missingLocal.length || imageError)}>
              <CollapsibleTrigger className="section-trigger flex w-full cursor-pointer items-center justify-start border-none bg-transparent px-0 text-left text-studio-text">{t('查看图层 / 导入 PNG')}</CollapsibleTrigger>
      <CollapsibleContent>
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
                    <Button asChild variant="link" size="compact"><a href={wikiPartUrl(name)} target="_blank" rel="noreferrer">
                      {name}
                    </a></Button>
                    {(localParts[name] || layerUrls.has(name)) && (
                      <span className="spire-editor__local">{localParts[name] ? t('已导入') : t('素材库')}</span>
                    )}
                  </li>
                ))}
              </ul>
              <Label className="spire-editor__upload">
                {t('选择 PNG 文件')}
                <Input
                  type="file"
                  accept="image/png,.png"
                  multiple
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []);
                    if (files.length) void uploadParts(files);
                    event.target.value = '';
                  }}
                />
              </Label>
            </CollapsibleContent></Collapsible>
          </fieldset>

          <footer className="spire-footer">
            <GifButton variant="default" className="spire-editor__export" disabled={!face || !ready || missingLocal.length > 0} />
            <Button variant="default"
              className="spire-editor__export"
              type="button"
              onClick={exportCard}
              disabled={exporting || !ready || missingLocal.length > 0}
            >
              <Download />
              {exporting ? t('正在导出…') : t('导出 PNG')}
            </Button>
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
