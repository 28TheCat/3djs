import MobilePanelHeading from '@/components/MobilePanelHeading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import PreviewCanvas from './PreviewCanvas';
import { PrintedBoard, type BoardPose } from './PrintedSurface';
import { useMaterialShortcut, useEdit, type Print } from '../workbench/edit';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { watchPreview } from '../utils/previewResolution';
import { CropGuide, useCropGuide } from './CropGuide';
import { useDisplayMotion } from './DisplayMotion';
import { CardMotion } from '../utils/cardMotion';
import { loadImage, readDataUrl } from '../utils/imageIO';
import { Upload, Sparkles } from 'lucide-react';
import SceneLoader from './SceneLoader';
import StudioStage from './StudioStage';
import { useLocale } from '../i18n';
import { Suspense, type PointerEvent, useEffect, useRef, useState } from 'react';

const ART = `${import.meta.env.BASE_URL}shikishi/pink-heart.png`;
const FOIL_COLORS = ['#f9d68a', '#b1faf5', '#c3b1ff', '#f9a9c7', '#f4f4e0'];
const CANVAS_SIZE = 768;

type Pose = { x: number; y: number };
const REST: Pose = { x: 0, y: 0 };

export default function ShikishiView() {
  const edit=useEdit();
  const [design,setDesign]=useState<Print>();
  const [reverse,setReverse]=useState(false);
  const settings = useDisplayMotion();
  const playback = useRef({ settings, reverse });
  const [showBack, setShowBack] = useState(false);
  const physical=design?.project;
  const { t } = useLocale();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pose = useRef<BoardPose>({x:0,y:0,invalidate:()=>{}});
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const wake = useRef<(shake?: boolean) => void>(() => {});
  const target = useRef(REST);
  const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const source = file ?? design?.front;
  const loaded = useRef<File | string | undefined>(undefined);
  const [artwork, setArtwork] = useState<HTMLImageElement | null>(null);
  const art = artwork?.src ?? ART;
  const [loadedSrc, setLoadedSrc] = useState('');
  const [error, setError] = useState('');
  const guide = useCropGuide();
  const [crop, setCrop] = useState({ x: 50, y: 50, zoom: 1 });

  useEffect(() => {
    if (loaded.current === source) return;
    setError('');
    setArtwork(null);
    loaded.current = undefined;
    if (!source) return;
    let active = true;
    const url = typeof source === 'string' ? Promise.resolve(source) : readDataUrl(source);
    void url.then(src => loadImage(src)).then(image => {
      if (!active) return;
      loaded.current = source;
      setArtwork(image);
    }).catch(() => {
      if (active) setError('无法读取这张图片，请重新选择。');
    });
    return () => {
      active = false;
    };
  }, [source]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const flakes = Array.from({ length: 100 }, (_, index) => ({
      x: 0.025 + Math.random() * 0.95,
      y: 0.85 + Math.random() * 0.13,
      floor: 0.86 + Math.random() * 0.12,
      vx: 0,
      vy: 0,
      spin: Math.random() * 4 - 2,
      angle: Math.random() * Math.PI,
      radius: 1.4 + Math.random() * 3.1,
      color: FOIL_COLORS[index % FOIL_COLORS.length],
    }));
    let request = 0;
    let previous = 0;
    let activeUntil = 0;
    const motion = new CardMotion(playback.current.reverse);
    let visibleBack: boolean | undefined;

    function draw(context: CanvasRenderingContext2D, dt: number) {
      context.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const gravityX = pose.current.y * 0.015;
      const gravityY = 0.66 + pose.current.x * 0.009;
      const dragFactor = Math.exp(-dt * 2.1);
      for (const flake of flakes) {
        flake.vx = (flake.vx + gravityX * dt) * dragFactor;
        flake.vy = (flake.vy + gravityY * dt) * dragFactor;
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;
        if (flake.x < 0.014 || flake.x > 0.986) {
          flake.x = Math.max(0.014, Math.min(0.986, flake.x));
          flake.vx *= -0.42;
        }
        if (flake.y > flake.floor || flake.y < 0.014) {
          flake.y = Math.max(0.014, Math.min(flake.floor, flake.y));
          flake.vy *= -0.29;
          flake.vx *= 0.97;
        }
        const speed = Math.abs(flake.vy) + Math.abs(flake.vx);
        flake.angle += flake.spin * speed * dt * 4;

        context.save();
        context.translate(flake.x * CANVAS_SIZE, flake.y * CANVAS_SIZE);
        context.rotate(flake.angle);
        context.globalAlpha = 0.57 + Math.abs(Math.cos(flake.angle)) * 0.4;
        context.fillStyle = flake.color;
        context.beginPath();
        context.moveTo(0, -flake.radius);
        context.lineTo(flake.radius * 0.74, 0);
        context.lineTo(0, flake.radius);
        context.lineTo(-flake.radius * 0.74, 0);
        context.fill();
        context.restore();
      }
    }

    // Keep the simulation in its original coordinate system when the buffer changes.
    const resolution = watchPreview(ctx.canvas, (dpr, mobile) => {
      const canvas = ctx.canvas;
      const width = mobile ? Math.min(CANVAS_SIZE, Math.round(canvas.clientWidth * dpr)) : CANVAS_SIZE;
      const height = mobile ? Math.min(CANVAS_SIZE, Math.round(canvas.clientHeight * dpr)) : CANVAS_SIZE;
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(width / CANVAS_SIZE, 0, 0, height / CANVAS_SIZE, 0, 0);
      draw(ctx, 0);
    });

    function tick(now: number) {
      request = 0;
      resolution.frame(previous ? (now - previous) / 1000 : 0);
      const dt = previous ? Math.min((now - previous) / 1000, 0.04) : 0;
      previous = now;
      const active = target.current !== REST;
      const { settings, reverse } = playback.current;
      const moving = motion.step(dt, reverse, active, target.current.x, target.current.y,
        active && drag.current === null, settings);
      // Turn the visible face toward the viewer without mirroring its print.
      const back = Math.cos(motion.y) < 0;
      if (visibleBack !== back) {
        visibleBack = back;
        setShowBack(back);
      }
      const x = motion.x * 180 / Math.PI;
      const y = Math.atan(Math.tan(motion.y)) * 180 / Math.PI;
      pose.current.x = x;
      pose.current.y = y;
      pose.current.invalidate();
      const style = board.current?.style;
      style?.setProperty('--rise', -100 * motion.rise + '%');
      style?.setProperty('--roll', motion.z + 'rad');
      style?.setProperty('--tilt-x', x + 'deg');
      style?.setProperty('--tilt-y', y + 'deg');
      // Tilt is in degrees. Keep the highlight on the board at full tilt.
      style?.setProperty('--light-x', (50 + Math.max(-48, Math.min(48, y * 1.7))) + '%');
      style?.setProperty('--light-y', (50 - x * 1.7) + '%');
      if (ctx) draw(ctx, reduceMotion.matches ? 0 : dt);
      if (moving || (!reduceMotion.matches && now < activeUntil)) request = requestAnimationFrame(tick);
      else previous = 0;
    }

    wake.current = (shake = false) => {
      if (shake) {
        for (const flake of flakes) {
          if (reduceMotion.matches) {
            flake.x = 0.04 + Math.random() * 0.92;
            flake.y = 0.15 + Math.random() * 0.81;
          } else {
            flake.vx = (Math.random() - 0.5) * 1.5;
            flake.vy = -0.5 - Math.random() * 1.9;
          }
        }
      }
      activeUntil = performance.now() + 4200;
      if (!request) request = requestAnimationFrame(tick);
    };
    draw(ctx, 0);

    return () => {
      resolution.dispose();
      cancelAnimationFrame(request);
      wake.current = () => {};
    };
  }, []);

  useEffect(() => {
    playback.current = { settings, reverse };
    wake.current();
  }, [settings, reverse]);

  function applyPose(next: Pose) {
    if (target.current === next) return;
    target.current = next;
    wake.current();
  }

  function startTilt(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || event.pointerType === 'mouse') return;
    drag.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTilt(event);
  }

  function moveTilt(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || (event.pointerType !== 'mouse' && drag.current !== event.pointerId)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = 2 * (event.clientX - rect.left) / rect.width - 1;
    const y = 2 * (event.clientY - rect.top) / rect.height - 1;

    applyPose({ x: -Math.max(-1, Math.min(1, y)) * .29,
      y: Math.max(-1, Math.min(1, x)) * .39 });
  }

  function endTilt(event: PointerEvent<HTMLDivElement>) {
    if (drag.current !== event.pointerId) return;
    drag.current = null;
    applyPose(REST);
  }

  const openEditor = (materials = false)=>edit({materials, reverse: materials && reverse, front:art,apply:result=>{
            setFile(null);setDesign(result);setReverse(false);setCrop({x:50,y:50,zoom:1});
          }});
  useMaterialShortcut(() => openEditor(true));

  return (
    <section className="shikishi-view" aria-labelledby="shikishi-heading">
      <div className="studio-layout">
        <StudioStage sidebar={sidebar} title="色纸预览" flipped={reverse} onFlip={() => setReverse(!reverse)}>
      <div className="shikishi-stage studio-stage" onPointerEnter={guide.dismiss}>
          <SceneLoader active={!error && ((!!source && !artwork) || loadedSrc !== art)} label={t('正在加载插画')} />
          <div
            className="shikishi-board"
            onPointerDown={startTilt}
            onPointerMove={moveTilt}
            onPointerLeave={() => { if (drag.current === null) applyPose(REST); }}
            onPointerUp={endTilt}
            onPointerCancel={endTilt}
            onLostPointerCapture={endTilt}
          >
            <div className="shikishi-surface" ref={board} style={physical ? {aspectRatio:physical.width/physical.height,borderRadius:physical.radius/physical.width*100+'%', background:physical.edge,boxShadow:'0 '+physical.depth+'px '+physical.edge} : art === ART ? { aspectRatio: 'auto' } : undefined}>
            <div className="shikishi-window" data-printed={!!design} data-blank={showBack && !design} style={art === ART ? { height: 'auto', aspectRatio: '1334 / 1002' } : undefined}>
              <img src={art} alt={art === ART ? t('手持粉色爱心锤的橙发少女') : t('自选色纸插画')} draggable={false}
                onLoad={() => setLoadedSrc(art)}
                onError={() => setError('无法读取这张图片，请重新选择。')}
                style={{ objectPosition: `${crop.x}% ${crop.y}%`, transformOrigin: `${crop.x}% ${crop.y}%`, transform: `scale(${crop.zoom})` }} />
              {showBack && design && <img src={design.back} alt="" draggable={false} />}
              {design && <div className="shikishi-print" style={{ transformOrigin: crop.x+'% '+crop.y+'%', transform: 'scale('+crop.zoom+')' }}>
                <PreviewCanvas frameloop="demand" orthographic camera={{position:[0,0,2],zoom:1}}>
                  <Suspense fallback={null}><PrintedBoard src={showBack ? design.back : design.front} coating={design.coating} reverse={showBack} pose={pose}/></Suspense>
                </PreviewCanvas>
              </div>}
              <canvas ref={canvasRef} width={CANVAS_SIZE} height={CANVAS_SIZE} aria-hidden="true" />
            </div>
            </div>
          </div>
          {!showBack && artwork && guide.visible && <CropGuide image={artwork} settings={{ ...crop, aspect: 1 }} />}
        </div>
      </StudioStage>

        <div className="studio-panel">
          <MobilePanelHeading title={t('赛博色纸')} />
          <header className="shikishi-intro">
            <h1 id="shikishi-heading">{t('赛博色纸')}</h1>
            <p>{t('移动鼠标或在触屏上拖动，调整色纸角度。')}</p>
          </header>
          <div className="stage-controls" ref={setSidebar} />
          <Button variant="default" className="controls__btn" onClick={() => openEditor()}>{t('编辑')}</Button>
          <div className="shikishi-controls">
            <Label className="badge-upload"><Upload />{t('上传插画')}<Input type="file" accept="image/*" onChange={event => {
              const selected = event.currentTarget.files?.[0];
              if (selected) {
                setCrop({ x: 50, y: 50, zoom: 1 });
                setDesign(undefined);setReverse(false);setFile(selected);
              }
              event.currentTarget.value = '';
            }} /></Label>
            {error && <p role="alert">{t(error)}</p>}
            {art !== ART && <>
              <div className="shikishi-placement" {...guide.controls}>
              <Label>{t('裁剪缩放 ·')} {Math.round(crop.zoom * 100)}%
                <RangeSlider aria-label={t('图案缩放')} min={1} max={3} step={0.05} value={crop.zoom}
                  onValueChange={next => setCrop({ ...crop, zoom: next })} /></Label>
              <Label>{t('水平位置')}<RangeSlider aria-label={t('水平位置')} min={0} max={100} value={crop.x}
                onValueChange={next => setCrop({ ...crop, x: next })} /></Label>
              <Label>{t('垂直位置')}<RangeSlider aria-label={t('垂直位置')} min={0} max={100} value={crop.y}
                onValueChange={next => setCrop({ ...crop, y: next })} /></Label>
              </div>
              <Button type="button" onClick={() => {
                setCrop({ x: 50, y: 50, zoom: 1 });
                setDesign(undefined);setReverse(false);setFile(null);
              }}>{t('恢复示例插画')}</Button>
            </>}
            <Button variant="default" type="button" onClick={() => wake.current(true)}><Sparkles />{t('晃动色纸')}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
