import EditorAction from './EditorAction';
import MaterialAction, { getMaterialName } from './MaterialAction';
import { useFlip } from '../hooks/useFlip';
import StudioSidebar, { StageControls } from '@/components/StudioSidebar';
import { Button } from '@/components/ui/button';
import { useMaterialShortcut, useEdit, useWorkbenchSession, type Print } from '../workbench/edit';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { StandStyle } from '../data/standStyles';
import { loadImage, readDataUrl } from '../utils/imageIO';
import { useLighting } from './Lighting';
import { GifButton } from './CardGif';
import { Layers, Pencil, Download, Box } from 'lucide-react';
import StudioStage from './StudioStage';
import { useLocale } from '../i18n';
import { starter, designBounds, type Design } from '../designer/design';
import { Activity, lazy, Suspense, useCallback, useRef, useState } from 'react';
import CardViewer from './CardViewer';
import SceneLoader from './SceneLoader';
import { createPortal } from 'react-dom';
import ControlsPanel, { type IntensitySettings } from './ControlsPanel';
import WallpaperExportPanel from './WallpaperExportPanel';
import { useDragRotation } from '../hooks/useDragRotation';
import { PRESETS, type PresetId } from '../data/cardPresets';
import { asset, COMMON_CARD, DEFAULT_CARD_BACK, ULTRARARE_CARD } from '../data/cardAssets';
import { CARD_W, CARD_H, getCardSize } from '../data/cardSize';
import { composeCardFront } from '../data/composeCardFront';
import { DEFAULT_TEMPLATE, type TemplateSettings } from '../data/cardTemplate';
import CardCropControls from './CardCropControls';
import LightingControls from './LightingControls';

const Workbench = lazy(() => import('../workbench/Workbench'));
const Designer = lazy(() => import('../designer/Designer'));

const DEFAULT_INTENSITY: IntensitySettings = {
  foilScale: 1,
  speedScale: 1,
};

/**
 * Self-contained "Card Render Preview" mode. This is the original App body,
 * lifted into its own component so each mode owns its scene host + drag hook
 * and re-initialises cleanly every time you switch modes.
 */
export default function CardView() {
  const edit = useEdit();
  const { request, close } = useWorkbenchSession();
  const [proof, setProof] = useState<Print>();
  const [materialJump, setMaterialJump] = useState(0);
  const [canvasHost, setCanvasHost] = useState<HTMLDivElement | null>(null);
  const attachCanvasHost = useCallback((node: HTMLDivElement | null) => {
    if (node) setCanvasHost(node);
  }, []);
  const [canPreview, setCanPreview] = useState(false);
  const snapshot = useRef<() => Print | undefined>(null);
  const drawing = !!request && !proof;
  function closeWorkbench() {
    close();
    setProof(undefined);
    setMaterialJump(0);
  }
  function previewDraft() {
    if (request) {
      const result = snapshot.current?.();
      if (!result) return;
      setProof(result);
    }
  }
  const [print, setPrint] = useState<Print>();
  const { rig } = useLighting();
  const { t, locale } = useLocale();
  const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
  const { flipped, setFlipped, toggleFlip } = useFlip();
  const [presetId, setPresetId] = useState<PresetId>('normal');
  const [intensity, setIntensity] =
    useState<IntensitySettings>(DEFAULT_INTENSITY);
  const [cardChoice, setCardChoice] = useState('isaac');
  const [customCardUrl, setCustomCardUrl] = useState<string>();
  const [frontSource, setFrontSource] = useState<string>();
  const [customAspect, setCustomAspect] = useState(CARD_W / CARD_H);
  const [template, setTemplate] = useState<{ url: string; aspect: number; back?: string }>();
  const [templateSettings, setTemplateSettings] = useState(DEFAULT_TEMPLATE);
  const templateRequest = useRef(0);
  const [cardScale, setCardScale] = useState(1);
  const [cornerRadius, setCornerRadius] = useState(0.07);
  const [customBack, setCustomBack] = useState<string>();
  const [backSource, setBackSource] = useState<string>();
  const [customBackAspect, setCustomBackAspect] = useState(CARD_W / CARD_H);
  const [backAspectOverride, setBackAspectOverride] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState<'preview' | 'edit' | 'export'>('preview');
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  // Activity disconnects refs temporarily. Keep the designer portal and its draft mounted.
  const attachStage = useCallback((node: HTMLDivElement | null) => {
    if (node) setStage(node);
  }, []);
  const [editing, setEditing] = useState(() => new URLSearchParams(location.search).get('view') === 'design');
  const [draft, setDraft] = useState<Design>();
  const [session, setSession] = useState<Design>();
  const [cropSide, setCropSide] = useState<'front' | 'back' | null>(null);
  const [exterior, setExterior] = useState(false);
  const [stand, setStand] = useState<StandStyle>('shadow');
  const [idleMotion, setIdleMotion] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [status, setStatus] = useState('');

  const sceneHostRef = useRef<HTMLDivElement | null>(null);
  const drag = useDragRotation({ hostRef: sceneHostRef, mouseHover: true, onTouchTap: toggleFlip });


  const builtInCard = cardChoice === 'rare' ? ULTRARARE_CARD : COMMON_CARD;
  const rawFront = cardChoice === 'custom' && customCardUrl
    ? customCardUrl
    : cardChoice === 'ember' ? asset('cards/front/arts/ember-echo.png')
    : builtInCard.front;
  const front = template?.url ?? rawFront;
  const back = template?.back ?? customBack ?? DEFAULT_CARD_BACK;
  const frontAspect = template?.aspect ?? (cardChoice === 'custom' ? customAspect
    : cardChoice === 'ember' ? 750 / 960 : builtInCard.frontAspect);
  const coating = print && presetId === 'normal' && print.front === front && print.back === back
    ? print.coating : undefined;
  const preset = coating ? { ...PRESETS.normal, uniforms: { ...PRESETS.normal.uniforms, coating } } : PRESETS[presetId];
  const backAspect = customBack && backAspectOverride ? customBackAspect : frontAspect;
  const cardSize = getCardSize(frontAspect, cardScale);
  if (print && print.front === front) {
    cardSize.depth = print.project.depth / print.project.width;
    cardSize.edge = print.project.edge;
  }
  const aspectWarning = Math.abs(Math.log(frontAspect / backAspect)) > 0.001
    ? t('正面与背面的宽高比不同（正面 {front}，背面 {back}）。背面会居中裁切以贴合卡片。')
      .replace('{front}', frontAspect.toFixed(3)).replace('{back}', backAspect.toFixed(3))
    : '';

  function openLayers() {
    const current = cardChoice === 'custom' && !template ? draft : undefined;
    const base = current ?? starter(2);
    const useArtwork = !current && (cardChoice === 'custom' || !!template);
    setSession({
      ...base,
      layers: useArtwork ? base.layers.map(l => l.label === '插画' ? { ...l, value: rawFront } : l) : base.layers,
      foil: presetId,
      strength: intensity.foilScale,
      exposure: intensity.exposure,
      back: template?.back ?? customBack,
    });
    setCropSide(null);
    setEditing(true);
  }

  function closeLayers() {
    setEditing(false);
    const url = new URL(location.href);
    if (url.searchParams.get('view') === 'design') {
      url.searchParams.delete('view');
      history.replaceState(null, '', url);
    }
  }

  function finishLayers(next: Design, url: string) {
    resetTemplate();
    setDraft(next);
    setCustomCardUrl(url);
    setFrontSource(url);
    setCardChoice('custom');
    const { w, h } = designBounds(next);
    setCustomAspect(w / h);
    if (next.back !== customBack) {
      setCustomBack(next.back);
      setBackSource(next.back);
      setBackAspectOverride(false);
    }
    setPresetId(next.foil);
    setIntensity({ ...intensity, foilScale: next.strength, exposure: next.exposure });
    setFlipped(false);
    setPage('preview');
    closeLayers();
  }

  function resetTemplate() {
    templateRequest.current++;
    setTemplate(undefined);
  }

  async function applyTemplate(settings: TemplateSettings) {
    const request = ++templateRequest.current;
    try {
      const next = await composeCardFront(rawFront, settings);
      if (request !== templateRequest.current) return;
      setTemplate(next);
      setFlipped(false);
      setStatus('');
    } catch {
      if (request === templateRequest.current) setStatus('无法合成卡面，请检查卡图和导入的素材。');
    }
  }

  async function uploadCard(file: File, side: 'front' | 'back') {
    let url: string;
    try {
      url = await readDataUrl(file);
    } catch {
      setStatus('无法读取图片，请选择其他文件。');
      return;
    }
    try {
      const image = await loadImage(url);
      if (side === 'front') {
        resetTemplate();
        setDraft(undefined);
        setFrontSource(url);
        setCustomCardUrl(url);
        setCustomAspect(image.naturalWidth / image.naturalHeight);
        setCardChoice('custom');
      } else {
        setBackSource(url);
        setCustomBack(url);
        setCustomBackAspect(image.naturalWidth / image.naturalHeight);
        setBackAspectOverride(false);
      }
      setFlipped(side === 'back');
      if (page === 'edit') setCropSide(side);
      setStatus('');
    } catch {
      setStatus('无法打开图片，请换一张 PNG、JPEG 或 WebP 图片。');
    }
  }

  async function downloadWallpaper() {
    setExporting(true);
    setExportStatus('正在打包壁纸…');
    try {
      const { exportWallpaper } = await import('../wallpaper/exportWallpaper');
      await exportWallpaper({
        front,
        back,
        mask: coating?.mask ?? COMMON_CARD.foilMask,
        flipped,
        idleMotion,
        cardSize,
        cornerRadius,
        customFront: !!template || cardChoice === 'custom' || cardChoice === 'ember',
        customBack: !!customBack,
        stretchBack: back === DEFAULT_CARD_BACK,
        uniforms: preset.uniforms,
        sparkles: preset.sparkles,
        lighting: rig,
        ...intensity,
      }, locale, t);
      setExportStatus('已导出。解压后导入 index.html。');
    } catch (error) {
      console.error(error);
      setExportStatus('导出失败，请重试。');
    } finally {
      setExporting(false);
    }
  }

  const openEditor = (materials = false) => edit({materials, reverse: materials && flipped, front,back,aspect:frontAspect,apply:result=>{
              setPrint(result);
              const {project:p,front,back}=result;
              resetTemplate();
              setDraft(undefined);
              setCardChoice('custom');
              setCustomCardUrl(front); setFrontSource(front);
              setCustomBack(back); setBackSource(back); setBackAspectOverride(false);
              setCustomAspect(p.width/p.height);
              setCornerRadius(p.radius/Math.min(p.width,p.height));
              setPresetId('normal'); setFlipped(false);
            }});
  function showEditor(materials = false) {
    setProof(undefined);
    setPage('preview');
    if (!request) openEditor(materials);
    else if (materials) setMaterialJump(value => value + 1);
  }
  useMaterialShortcut(() => showEditor(true), !editing && !drawing);
  const previewSize = proof ? {
    ...getCardSize(proof.project.width / proof.project.height, cardScale),
    depth: proof.project.depth / proof.project.width,
    edge: proof.project.edge,
  } : cardSize;

  return (
    <div className={`studio-layout card-workspace--${page}`}>
      <StudioStage sidebar={sidebar} title="卡牌预览" stand={editing || drawing ? 'none' : stand} onStandChange={editing || drawing ? undefined : setStand}
        flipped={flipped} onFlip={editing || drawing ? undefined : toggleFlip}>
      <div className="scene-host studio-stage" ref={attachStage}>
        <div className="card-render-surface" ref={sceneHostRef}>
          {!editing && !drawing && <CardViewer
            flipped={flipped}
            onRequestFlip={toggleFlip}
            drag={drag}
            preset={proof ? { ...PRESETS.normal, uniforms: { ...PRESETS.normal.uniforms, coating: proof.coating } } : preset}
            intensity={intensity}
            frontUrl={proof?.front ?? front}
            backUrl={proof?.back ?? back}
            cardSize={previewSize}
            cornerRadius={proof ? proof.project.radius / Math.min(proof.project.width, proof.project.height) : cornerRadius}
            exterior={page === 'preview' && exterior}
            stand={stand}
            wallpaperIdleMotion={page === 'export' ? idleMotion : page === 'edit' ? false : undefined}
          />}
        </div>
        <div ref={attachCanvasHost} hidden={!drawing} className="absolute inset-0" />
        {page === 'edit' && cropSide && (cropSide === 'front' ? frontSource : backSource) && (
          <div className="card-crop-overlay">
            <CardCropControls
              key={cropSide + (cropSide === 'front' ? frontSource : backSource)}
              side={cropSide}
              source={(cropSide === 'front' ? frontSource : backSource)!}
              defaultAspect={cropSide === 'back' ? frontAspect : 0}
              onCancel={() => setCropSide(null)}
              onApply={(url, aspect, side) => {
                if (side === 'front') {
                  resetTemplate();
                  setDraft(undefined);
                  setCustomCardUrl(url);
                  setCustomAspect(aspect);
                  setCardChoice('custom');
                } else {
                  setCustomBack(url);
                  setCustomBackAspect(aspect);
                  setBackAspectOverride(true);
                }
                setFlipped(side === 'back');
                setCropSide(null);
              }}
            />
          </div>
        )}
      </div>
      </StudioStage>
      {editing && stage && (
        <Suspense fallback={<>
          <div className="studio-panel" aria-busy="true" />
          {createPortal(<SceneLoader active label={t('正在加载卡牌图层…')} />, stage)}
        </>}>
          <Designer toolsRef={setSidebar} stage={stage} draft={session} onCancel={closeLayers} onDone={finishLayers} />
        </Suspense>
      )}
      {!editing && page === 'preview' && (
        <StudioSidebar as="nav" title={t('卡牌展示')} className="card-preview-actions" aria-label={t('卡牌操作')}>
          <h1>{t('卡牌展示')}</h1>
          {drawing ? (
            <Button className="controls__btn" disabled={!canPreview} onClick={previewDraft}>
              <Box />{t('3D 预览')}
            </Button>
          ) : (
            <EditorAction action="edit" onClick={() => showEditor()}>
              <Pencil />{t(proof ? '← 返回编辑' : '卡牌编辑')}
            </EditorAction>
          )}
          {!drawing && <MaterialAction
            name={proof ? getMaterialName(proof.project, flipped ? 'back' : 'front')
              : print && print.front === front && presetId === 'normal'
                ? getMaterialName(print.project, flipped ? 'back' : 'front') : PRESETS[presetId].label}
            onOpen={showEditor} />}
          <StageControls toolsRef={setSidebar} />
          {request && canvasHost && (
            <Activity mode={drawing ? 'visible' : 'hidden'}>
              <Suspense fallback={<span>{t('加载中…')}</span>}>
                <Workbench mode="card" stage={canvasHost} request={request} materialJump={materialJump} snapshot={snapshot} onReady={setCanPreview} close={closeWorkbench} />
              </Suspense>
            </Activity>
          )}
          <LightingControls value={intensity} onChange={patch => setIntensity({ ...intensity, ...patch })} />
          {!drawing && <>
          <h2>{t('展示场景')}</h2>
          <ToggleGroup type="single" className="card-preview-scenes flex gap-2" aria-label={t('展示场景')}
            value={exterior ? 'outside' : 'studio'} onValueChange={scene => { if (scene) setExterior(scene === 'outside'); }}>
            <ToggleGroupItem className="controls__btn flex-1" value="studio">{t('默认')}</ToggleGroupItem>
            <ToggleGroupItem className="controls__btn flex-1" value="outside">{t('外景')}</ToggleGroupItem>
          </ToggleGroup>
          </>}
          {!request && <>
          <Button variant="ghost" type="button" className="controls__btn" onClick={() => setPage('edit')}>{t('快速套框与裁剪')}</Button>
          <Button variant="ghost" type="button" className="controls__btn" onClick={openLayers}><Layers />{t('多图层制卡')}</Button>
          <Button variant="ghost" type="button" className="controls__btn" onClick={() => setPage('export')}>
            <Download />{t('导出壁纸 →')}
          </Button>
          <GifButton />
          </>}
        </StudioSidebar>
      )}
      {!editing && (page === 'export' ? (
        <WallpaperExportPanel
          toolsRef={setSidebar}
          cardScale={cardScale}
          onScaleChange={setCardScale}
          cornerRadius={cornerRadius}
          onCornerRadiusChange={setCornerRadius}
          presetId={presetId}
          onPresetChange={setPresetId}
          intensity={intensity}
          onIntensityChange={setIntensity}
          idleMotion={idleMotion}
          onIdleMotionChange={setIdleMotion}
          flipped={flipped}
          onFlip={toggleFlip}
          onBack={() => setPage('edit')}
          onExport={downloadWallpaper}
          exporting={exporting}
          aspectWarning={aspectWarning}
          status={exportStatus}
        />
      ) : page === 'edit' && <ControlsPanel
        toolsRef={setSidebar}
        presetId={presetId}
        onPresetChange={setPresetId}
        intensity={intensity}
        onIntensityChange={setIntensity}
        cardChoice={cardChoice}
        onCardChoiceChange={(choice) => {
          resetTemplate();
          setCardChoice(choice);
        }}
        hasCustomCard={!!customCardUrl}
        onCustomCard={(file) => uploadCard(file, 'front')}
        onCustomBack={(file) => uploadCard(file, 'back')}
        frontSource={frontSource}
        backSource={backSource}
        onOpenCrop={setCropSide}
        hasCustomBack={!!customBack}
        aspectWarning={aspectWarning}
        onResetBack={() => {
          setCustomBack(undefined);
          setBackAspectOverride(false);
        }}
        onOpenExport={() => setPage('export')}
        onBack={() => setPage('preview')}
        status={status}
        cardScale={cardScale}
        onCardScaleChange={setCardScale}
        cornerRadius={cornerRadius}
        onCornerRadiusChange={setCornerRadius}
        templateApplied={!!template}
        templateSettings={templateSettings}
        onTemplateChange={setTemplateSettings}
        onApplyTemplate={applyTemplate}
        onResetTemplate={resetTemplate}
        onOpenLayers={openLayers}
      />)}
    </div>
  );
}
