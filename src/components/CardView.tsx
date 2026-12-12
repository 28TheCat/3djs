import { useCallback, useRef, useState } from 'react';
import CardViewer from './CardViewer';
import ControlsPanel, { type IntensitySettings } from './ControlsPanel';
import WallpaperExportPanel from './WallpaperExportPanel';
import { useDragRotation } from '../hooks/useDragRotation';
import { PRESETS, type PresetId } from '../data/cardPresets';
import { asset, COMMON_CARD, ULTRARARE_CARD } from '../data/cardAssets';
import { CARD_W, CARD_H, getCardSize } from '../data/cardSize';
import { composeCardFront } from '../data/composeCardFront';
import { DEFAULT_TEMPLATE, type TemplateSettings } from '../data/cardTemplate';
import CardCropControls from './CardCropControls';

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
  const [flipped, setFlipped] = useState(false);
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
  const [cropSide, setCropSide] = useState<'front' | 'back' | null>(null);
  const [exterior, setExterior] = useState(false);
  const [idleMotion, setIdleMotion] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [status, setStatus] = useState('');
  const toggleFlip = useCallback(() => setFlipped((prev) => !prev), []);

  const sceneHostRef = useRef<HTMLDivElement | null>(null);
  const drag = useDragRotation({ hostRef: sceneHostRef, mouseHover: true, onTouchTap: toggleFlip });

  const preset = PRESETS[presetId];
  const rawFront = cardChoice === 'custom' && customCardUrl
    ? customCardUrl
    : cardChoice === 'ember' ? asset('cards/front/arts/ember-echo.png')
    : cardChoice === 'isaac' ? asset('cards/front/isaac-rebirth-steam-cards/09-IX-the-hermit.png')
    : cardChoice === 'rare' ? ULTRARARE_CARD.front : COMMON_CARD.front;
  const front = template?.url ?? rawFront;
  const back = template?.back ?? customBack ?? COMMON_CARD.back;
  const frontAspect = template?.aspect ?? (cardChoice === 'custom' ? customAspect
    : cardChoice === 'ember' ? 750 / 960 : CARD_W / CARD_H);
  const backAspect = customBack && backAspectOverride ? customBackAspect : frontAspect;
  const cardSize = getCardSize(frontAspect, cardScale);
  const aspectWarning = Math.abs(Math.log(frontAspect / backAspect)) > 0.001
    ? `正面与背面的宽高比不同（正面 ${frontAspect.toFixed(3)}，背面 ${backAspect.toFixed(3)}）。背面会居中裁切以贴合卡片。`
    : '';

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

  function uploadCard(file: File, side: 'front' | 'back') {
    const reader = new FileReader();
    reader.onerror = () => setStatus('无法读取图片，请选择其他文件。');
    reader.onload = async () => {
      const url = String(reader.result);
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        if (side === 'front') {
          resetTemplate();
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
    };
    reader.readAsDataURL(file);
  }

  async function downloadWallpaper() {
    setExporting(true);
    setExportStatus('正在打包壁纸…');
    try {
      const { exportWallpaper } = await import('../wallpaper/exportWallpaper');
      await exportWallpaper({
        front,
        back,
        mask: COMMON_CARD.foilMask,
        flipped,
        idleMotion,
        cardSize,
        cornerRadius,
        customFront: !!template || cardChoice === 'custom' || cardChoice === 'ember',
        customBack: !!customBack,
        uniforms: preset.uniforms,
        sparkles: preset.sparkles,
        ...intensity,
      });
      setExportStatus('已导出。解压后导入 index.html。');
    } catch (error) {
      console.error(error);
      setExportStatus('导出失败，请重试。');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={`studio-layout card-workspace--${page}`}>
      <div className="scene-host studio-stage">
        <div className="card-render-surface" ref={sceneHostRef}>
          <CardViewer
            flipped={flipped}
            onRequestFlip={toggleFlip}
            drag={drag}
            preset={preset}
            intensity={intensity}
            frontUrl={front}
            backUrl={back}
            cardSize={cardSize}
            cornerRadius={cornerRadius}
            exterior={page === 'preview' && exterior}
            wallpaperIdleMotion={page === 'export' ? idleMotion : undefined}
          />
        </div>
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
      {page === 'preview' && (
        <nav className="card-preview-actions studio-panel" aria-label="卡牌操作">
          <div className="card-preview-scenes" role="group" aria-label="展示场景">
            <button type="button" className="controls__btn controls__btn--ghost" aria-pressed={!exterior} onClick={() => setExterior(false)}>
              默认
            </button>
            <button type="button" className="controls__btn controls__btn--ghost" aria-pressed={exterior} onClick={() => setExterior(true)}>
              外景
            </button>
          </div>
          <button type="button" className="controls__btn controls__btn--ghost" onClick={toggleFlip}>
            {flipped ? '显示正面' : '翻转卡片'}
          </button>
          <button type="button" className="controls__btn controls__btn--primary" onClick={() => setPage('edit')}>
            卡片编辑
          </button>
          <button type="button" className="controls__btn controls__btn--ghost" onClick={() => {
            setTemplateSettings(current => ({ ...current, layered: true }));
            setPage('edit');
          }}>多图层制卡</button>
          <button type="button" className="controls__btn controls__btn--ghost" onClick={() => setPage('export')}>
            导出壁纸 →
          </button>
        </nav>
      )}
      {page === 'export' ? (
        <WallpaperExportPanel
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
        flipped={flipped}
        onFlip={toggleFlip}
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
      />}
    </div>
  );
}
