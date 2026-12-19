import { createPortal } from 'react-dom';
import { useImperativeHandle, type Ref } from 'react';
import type { Print } from './edit';
import StudioSidebar, { StageControls } from '@/components/StudioSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectItem } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { useMaterialShortcut } from './edit';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Box,
  Check,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Lock,
  Plus,
  Redo2,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  LayoutGrid,
} from 'lucide-react';
import type { AppMode } from '../components/ModeSwitcher';
import { drawLayer, layer, W, type Layer } from '../designer/design';
import { useLocale } from '../i18n';
import { loadImage, readDataUrl } from '../utils/imageIO';
import { downloadPng } from '../utils/download';
import {
  createProject,
  makeCoating,
  finishes,
  paint,
  products,
  resize,
  templates,
  type Side,
  type Face,
  type Project,
} from './project';
import { fromPreview, useImages, useProject } from './useProject';
import StudioStage from '../components/StudioStage';
import type { EditRequest } from './edit';
import './workbench.css';

const icons = [LayoutGrid, Layers, Box, Sparkles, Download];
type Props = { mode: AppMode; request: EditRequest; close: () => void;
  materialJump?: number;
  stage?: HTMLElement;
  onReady?: (ready: boolean) => void;
  snapshot?: Ref<() => Print | undefined>;
};

function Tile({ mode, index }: { mode: AppMode; index: number }) {
  const p = useMemo(() => createProject(mode, index), [mode, index]);
  const { images, ready } = useImages(p);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ready) return;
    const c = ref.current!;
    c.width = 200;
    c.height = Math.round((200 * p.height) / p.width);
    c.getContext('2d')!.drawImage(
      paint(p, p.front, mode === 'badge', images, false, true),
      0,
      0,
      c.width,
      c.height,
    );
  }, [images, p, ready, mode]);
  return <canvas ref={ref} />;
}

export default function Workbench({ mode, request, close, stage, snapshot, onReady, materialJump }: Props) {
  const { t } = useLocale();
  const { state, status, change, undo, end } = useProject(mode, request);
  const [step, setStep] = useState(request.materials ? 3 : 1);
  useEffect(() => {
    if (materialJump) setStep(3);
  }, [materialJump]);

  const [side, setSide] = useState<Side>(request.reverse ? 'back' : 'front');
  const [selected, select] = useState('');
  const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useMaterialShortcut(() => go(3), !!state && !busy);
  const editor = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; l: Layer } | null>(null);
  const round = mode === 'badge';
  const steps = ['选择模板', '编辑图案', '实体属性', '材质', '导出'];
  const project = state?.current;
  const { images, ready, failed } = useImages(project);
  const print = useMemo(
    () => project && paint(project, project[side], round, images, false, false, true),
    [project, images, side, round],
  );
  useEffect(() => {
    if (editor.current && print) {
      const c = editor.current;
      c.width = print.width;
      c.height = print.height;
      c.getContext('2d')!.drawImage(print, 0, 0);
    }
  }, [print]);
  useEffect(() => {
    onReady?.(!!project && ready && !busy);
    return () => onReady?.(false);
  }, [onReady, !!project, ready, busy]);
  useImperativeHandle(snapshot, () => () => {
    if (!project || !ready || busy) return;
    try {
      return renderPrint(project);
    } catch {
      setError('导出失败');
    }
  });
  if (!project || !state) return <div className="wb-wait">{t('加载中…')}</div>;
  const p = project;
  const f = p[side],
    ls = f.layers;
  const active = ls.find((l) => l.id === selected) ?? [...ls].reverse().find((l) => !l.locked) ?? ls.at(-1);
  const index = active ? ls.indexOf(active) : -1;
  const h = (W * p.height) / p.width;
  const patch = (data: Partial<Project>, key?: string) => change({ ...p, ...data }, key);
  const face = (data: Partial<Face>, key?: string) => patch({ [side]: { ...f, ...data } }, key);
  const adjust = (data: Partial<Layer>, key?: string, target = active) => {
    if (target)
      face({ layers: ls.map((l) => (l.id === target.id ? { ...l, ...data } : l)) }, key && target.id + key);
  };
  function add(l: Layer) {
    select(l.id);
    face({ layers: [...ls, l] });
  }
  function move(n: number) {
    if (!active) return;
    const next = [...ls];
    next.splice(index, 1);
    next.splice(index + n, 0, active);
    face({ layers: next });
  }
  async function upload(file: File, replace = false) {
    setBusy(true);
    setError('');
    try {
      const url = await readDataUrl(file);
      const img = await loadImage(url);
      const ratio = img.naturalWidth / img.naturalHeight;
      const width = Math.max(W, h * ratio);
      if (replace) adjust({ value: url, crop: undefined, label: file.name });
      else add(layer('image', { value: url, label: file.name, w: width, h: width / ratio, y: h / 2 }));
    } catch {
      setError('图片读取失败');
    } finally {
      setBusy(false);
    }
  }
  function fileButton(replace = false) {
    return (
      <MediaUpload className="wb-upload controls__btn" onFiles={files => void upload(files[0], replace)}>
        <ImagePlus />
        {t(replace ? '替换图片' : '上传素材')}
      </MediaUpload>
    );
  }
  function range(
    name: string,
    value: number,
    min: number,
    max: number,
    update: (v: number) => void,
    unit = '',
    increment = 1,
  ) {
    return (
      <Label className="wb-range">
        <span>{t(name)}</span>
        <output>
          {+value.toFixed(2)}
          {unit}
        </output>
        <Slider
          aria-label={t(name)}
          min={min}
          max={max}
          step={increment}
          value={value}
          onValueChange={update}
          onValueCommit={end}
        />
      </Label>
    );
  }
  function color(name: string, value: string, update: (v: string) => void) {
    return (
      <Label className="wb-color">
        {t(name)}
        <Input type="color" value={value} onChange={(e) => update(e.target.value)} onBlur={end} />
      </Label>
    );
  }
  function go(i: number) {
    setStep(i);
    end();
  }
  function choose(i: number) {
    change(i === -2 ? fromPreview(mode, request) : createProject(mode, i));
    select('');
    setSide('front');
    go(1);
  }
  function flip(s: Side) {
    setSide(s);
    select('');
    end();
  }
  const label = (l: Layer) =>
    l.label
      ? t(l.label)
      : l.kind === 'text'
        ? l.value
        : t({ image: '图片', star: '星形', panel: '色块', frame: '边框' }[l.kind]);
  function renderPrint(project: Project): Print {
    const url = (s: Side) => paint(project, project[s], round, images).toDataURL();
    return { project, coating: makeCoating(project, round, images), front: url('front'), back: url('back') };
  }
  function finish() {
    try {
      request.apply(renderPrint(p));
      close();
    } catch {
      setError('导出失败');
    }
  }
  async function save(s: Side) {
    try {
      const canvas = paint(p, p[s], round, images, false, true);
      await downloadPng(canvas, mode + '-' + s);
      setError('');
    } catch {
      setError('导出失败');
    }
  }
  const canvas = (
        <div className="wb-space" data-edit={step === 1}>
          <canvas
            ref={editor}
            className="wb-flat"
            style={{
              aspectRatio: p.width / p.height,
              width: 'min(80cqw, ' + (80 * p.width) / p.height + 'cqh)',
              borderRadius: round
                ? '50%'
                : (p.radius / p.width) * 100 + '% / ' + (p.radius / p.height) * 100 + '%',
            }}
            onPointerDown={(e) => {
              if (step !== 1 || busy) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) * W) / rect.width,
                y = ((e.clientY - rect.top) * h) / rect.height;
              const pixel = document.createElement('canvas');
              pixel.width = pixel.height = 1;
              const c = pixel.getContext('2d', { willReadFrequently: true })!;
              c.translate(-x, -y);
              const l = [...ls].reverse().find((item) => {
                if (item.locked) return false;
                drawLayer(c, item, images);
                return c.getImageData(0, 0, 1, 1).data[3] > 0;
              });
              if (!l) return;
              select(l.id);
              drag.current = { x: e.clientX, y: e.clientY, l };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const a = drag.current;
              if (!a) return;
              const b = e.currentTarget.getBoundingClientRect();
              adjust(
                {
                  x: a.l.x + ((e.clientX - a.x) * W) / b.width,
                  y: a.l.y + ((e.clientY - a.y) * h) / b.height,
                },
                'drag',
                a.l,
              );
            }}
            onLostPointerCapture={() => {
              drag.current = null;
              end();
            }}
          />
          {!ready && <span className="wb-wait">{t(failed ? '图片读取失败' : '加载中…')}</span>}
        </div>
  );
  const controls = (
    <>
        <div className="wb-row">
          <Button className="controls__btn" disabled={busy} onClick={close}>
            {t('← 返回展示')}
          </Button>
          <Button variant="default" className="controls__btn" disabled={busy || !ready} onClick={finish}>
            <Check />
            {t('完成编辑')}
          </Button>
        </div>
        {!stage && <StageControls toolsRef={setSidebar} />}
        <div className="wb-row">
          <Button size="icon" title={t('撤销')} disabled={!state.past.length || busy} onClick={() => undo()}>
            <Undo2 />
          </Button>
          <Button size="icon" title={t('重做')} disabled={!state.future.length || busy} onClick={() => undo(true)}>
            <Redo2 />
          </Button>
          {(['front', 'back'] as const).map((s) => (
            <Button key={s} aria-pressed={s === side} disabled={busy} onClick={() => flip(s)}>
              {t(s === 'front' ? '正面' : '背面')}
            </Button>
          ))}
        </div>
        <nav aria-label={t('设计步骤')} className="wb-steps">
          {steps.map((name, i) => {
            const Icon = icons[i];
            return (
              <Button key={name} aria-pressed={step === i} disabled={busy} onClick={() => go(i)}>
                <Icon />
                <span>{t(name)}</span>
              </Button>
            );
          })}
        </nav>

        <small>
          {p.width} × {p.height} mm · {t(status)}
        </small>
        <fieldset disabled={busy} key={step}>
          {step === 0 && (
            <>
              <Button variant="default" className="controls__btn" onClick={() => choose(-1)}>
                <Plus />
                {t('空白创建')}
              </Button>
              <Button onClick={() => choose(-2)}>{t('载入当前展示')}</Button>
              <h3>
                {t(products[mode])} · {t('模板库')}
              </h3>
              <div className="wb-tiles">
                {templates[mode].map((name, i) => (
                  <Button key={name} onClick={() => choose(i)}>
                    <Tile mode={mode} index={i} />
                    {t(name)}
                  </Button>
                ))}
              </div>
              <small>{t('选择模板会替换双面设计，可撤销。')}</small>
            </>
          )}
          {step === 1 && (
            <>
              <div className="wb-row">
                {fileButton()}
                <Button
                  onClick={() =>
                    add(
                      layer('text', {
                        value: t('文字'),
                        y: h / 2,
                        w: W * 0.8,
                        color: '#43336e',
                        size: 64,
                        bold: true,
                      }),
                    )
                  }
                >
                  <Type />
                  {t('文字')}
                </Button>
                <Button size="icon" title={t('星形')} onClick={() => add(layer('star', { w: 120, h: 120, y: h / 2 }))}>
                  <Sparkles />
                </Button>
              </div>
              {color('底色', f.background, (v) => face({ background: v }, 'base'))}
              <div className="wb-list">
                {ls
                  .map((l, i) => (
                    <div className="wb-row" key={l.id} data-active={l === active}>
                      <Button onClick={() => select(l.id)}>
                        <span>
                          {i + 1}　{label(l)}
                        </span>
                      </Button>
                      <Button size="icon" title={t('锁定')} onClick={() => adjust({ locked: !l.locked }, '', l)}>
                        {l.locked ? <Lock /> : <Unlock />}
                      </Button>
                      <Button size="icon" title={t('显示 / 隐藏')} onClick={() => adjust({ hidden: !l.hidden }, '', l)}>
                        {l.hidden ? <EyeOff /> : <Eye />}
                      </Button>
                    </div>
                  ))
                  .reverse()}
              </div>
              {active && (
                <>
                  <div className="wb-row">
                    <Button size="icon"
                      title={t('上移')}
                      disabled={index === ls.length - 1 || active.locked}
                      onClick={() => move(1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button size="icon" title={t('下移')} disabled={!index || active.locked} onClick={() => move(-1)}>
                      <ArrowDown />
                    </Button>
                    <Button disabled={active.locked} onClick={() => adjust({ x: W / 2, y: h / 2 })}>
                      {t('居中')}
                    </Button>
                    <Button size="icon"
                      title={t('删除')}
                      disabled={active.locked}
                      onClick={() =>
                        face({
                          layers: ls.filter((l) => l !== active),
                          mask: f.mask === active.id ? undefined : f.mask,
                        })
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  {!active.locked && (
                    <>
                      {active.kind === 'image' ? (
                        fileButton(true)
                      ) : (
                        <>
                          {active.kind === 'text' && (
                            <Textarea
                              aria-label={t('文字')}
                              value={active.value}
                              onChange={(e) => adjust({ value: e.target.value }, 'text')}
                              onBlur={end}
                            />
                          )}
                          {color('颜色', active.color, (v) => adjust({ color: v }, 'color'))}
                        </>
                      )}
                      {range(
                        '缩放',
                        active.scale * 100,
                        5,
                        400,
                        (v) => adjust({ scale: v / 100 }, 'scale'),
                        '%',
                      )}
                      {range('旋转', active.angle, -180, 180, (v) => adjust({ angle: v }, 'angle'), '°')}
                      {range(
                        '水平位置',
                        (active.x / W) * 100,
                        -50,
                        150,
                        (v) => adjust({ x: (v * W) / 100 }, 'x'),
                        '%',
                      )}
                      {range(
                        '垂直位置',
                        (active.y / h) * 100,
                        -50,
                        150,
                        (v) => adjust({ y: (v * h) / 100 }, 'y'),
                        '%',
                      )}
                      {range(
                        '不透明度',
                        active.opacity * 100,
                        0,
                        100,
                        (v) => adjust({ opacity: v / 100 }, 'opacity'),
                        '%',
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
          {step === 2 && (
            <>
              {range(
                round ? '直径' : '宽度',
                p.width,
                30,
                240,
                (v) => change(resize(p, v, round ? v : p.height), 'width'),
                ' mm',
              )}
              {!round &&
                range('高度', p.height, 30, 240, (v) => change(resize(p, p.width, v), 'height'), ' mm')}
              {!round &&
                range(
                  '圆角',
                  p.radius,
                  0,
                  Math.min(p.width, p.height) / 2,
                  (v) => patch({ radius: v }, 'radius'),
                  ' mm',
                  0.5,
                )}
              {range('厚度', p.depth, 0.2, 12, (v) => patch({ depth: v }, 'depth'), ' mm', 0.1)}
              {range('包边宽度', p.rim, 0, 6, (v) => patch({ rim: v }, 'rim'), ' mm', 0.1)}
              {color('边缘颜色', p.edge, (v) => patch({ edge: v }, 'edge'))}
            </>
          )}
          {step === 3 && (
            <>
              <div className="wb-options">
                {finishes.map((name, i) => (
                  <Button key={name} aria-pressed={f.finish === i} onClick={() => face({ finish: i })}>
                    <i className={'wb-sample finish-' + i} />
                    {t(name)}
                    {f.finish === i && <Check />}
                  </Button>
                ))}
              </div>
              {range('材质强度', f.strength * 100, 0, 100, (v) => face({ strength: v / 100 }, 'finish'), '%')}
              <Label>
                {t('材质范围')}
                <Select value={f.mask ?? ''} onValueChange={(mask) => face({ mask: mask || undefined })}>
                  <SelectItem value="">{t('整个表面')}</SelectItem>
                  {ls.map((l, i) => (
                    <SelectItem key={l.id} value={l.id}>
                      {i + 1} · {label(l)}
                    </SelectItem>
                  ))}
                </Select>
              </Label>
              <small>{t('选择图层后，效果仅作用于该图层的不透明区域。')}</small>
            </>
          )}
          {step === 4 && (
            <>
              <h3>
                {t(products[mode])}　{p.width} × {p.height} × {p.depth} mm
              </h3>
              <Button disabled={!ready} onClick={() => save('front')}>
                {t('正面')} PNG
              </Button>
              <Button disabled={!ready} onClick={() => save('back')}>
                {t('背面')} PNG
              </Button>
              <small>{t('平面图保留轮廓和包边，不包含光照和材质效果。')}</small>
            </>
          )}
          {error && <span role="alert">{t(error)}</span>}
        </fieldset>
    </>
  );
  if (stage) return (
    <div className="wb flex flex-col gap-2.5" onPointerUp={end}>
      {createPortal(canvas, stage)}
      {controls}
    </div>
  );
  return (
    <div className="studio-layout" onPointerUp={end}>
      <StudioStage title={products[mode]} sidebar={sidebar}>{canvas}</StudioStage>
      <StudioSidebar as="aside" title={t('编辑')} className="wb">
        {controls}
      </StudioSidebar>
    </div>
  );
}
import MediaUpload from '@/components/MediaUpload';
