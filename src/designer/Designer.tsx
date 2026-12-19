import StudioSidebar, { StageControls } from '@/components/StudioSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectItem } from '@/components/ui/select';
import { Slider as RangeSlider } from '@/components/ui/slider';
import LayerCrop from './LayerCrop';
import { loadImage, readDataUrl } from '../utils/imageIO';
import { downloadPng } from '../utils/download';
import LightingControls from '../components/LightingControls';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import {
  Undo2,
  Redo2,
  Save,
  Download,
  Check,
  Type,
  ImagePlus,
  Crop,
  Layers,
  Star,
  Square,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  RotateCw,
  Maximize2,
  Image,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import { useLocale } from '../i18n';
import { PRESETS } from '../data/cardPresets';
import {
  W,
  H,
  designBounds,
  draw,
  pickLayer,
  cropLayer,

  layer,
  starter,
  styles,
  scenes,
  thumbnail,
  type Design,
  type Layer,
} from './design';
import { library, type Saved } from './library';
import { createPortal } from 'react-dom';

const labels = { text: '文字', image: '插画', panel: '色块', frame: '卡框', star: '星芒' };
const symbols = { text: Type, image: Image, panel: Square, frame: LayoutTemplate, star: Star };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const percent = (n: number) => n * 100 + '%';
type Gesture = { start: Design; target: Layer; mode: string; x: number; y: number; rect: DOMRect };
function numbered(d: Design): Design {
  return { ...d, layers: d.layers.map((l, i) => ({ ...l, number: l.number ?? i + 1 })) };
}
const initial = starter(2);
const presets = styles.map((_, i) => i === 2 ? undefined : thumbnail(starter(i), new Map()));
const gallery = scenes.map((value) =>
  thumbnail({ ...initial, layers: [layer('image', { value, w: W, h: H })] }, new Map()),
);

type Props = {
  stage: HTMLDivElement;
  toolsRef: React.Ref<HTMLDivElement>;
  draft?: Design;
  onDone: (design: Design, url: string) => void;
  onCancel: () => void;
};

export default function Designer({ toolsRef, stage, draft, onDone, onCancel }: Props) {
  const { t } = useLocale();
  const [design, setDesign] = useState(() => numbered(draft ?? initial));
  const [cropping, setCropping] = useState(false);
  const [selected, select] = useState(design.layers.find(l => l.label === '卡名')?.id ?? design.layers.at(-1)?.id);
  const [tab, setTab] = useState(2);
  const [strikePreview, setStrikePreview] = useState<string>();
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [name, setName] = useState('');
  const [message, notify] = useState('');
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef(new Map<string, HTMLImageElement>());
  const past = useRef<Design[]>([]),
    future = useRef<Design[]>([]);
  const gesture = useRef<Gesture | null>(null);
  const bounds = designBounds(design);
  const group = useRef('');
  const index = design.layers.findIndex((l) => l.id === selected);
  const active = design.layers[index];
  const source = ready && active?.kind === 'image' ? images.current.get(active.value) : undefined;
  useEffect(() => {
    let alive = true;
    preload(design).then(() => {
      if (!alive) return;
      draw(canvas.current!, design, images.current);
      setReady(true);
    }).catch(() => alive && notify(t('图片读取失败')));
    preload(initial).then(() => {
      if (alive) setStrikePreview(thumbnail(initial, images.current));
    }).catch(() => {});
    return () => { alive = false; };
  }, []);
  useLayoutEffect(() => {
    draw(canvas.current!, design, images.current);
  }, [design]);
  useEffect(() => {
    library('list')
      .then(setSaved)
      .catch(() => notify(t('无法读取本地模板')));
  }, [t]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => notify(''), 3200);
    return () => clearTimeout(timer);
  }, [message]);

  function remember(previous: Design) {
    past.current = [...past.current.slice(-49), previous];
    future.current = [];
  }
  function change(next: Design, key = '') {
    if (!key || key !== group.current) remember(design);
    group.current = key;
    setDesign(next);
  }
  function undo(redo = false) {
    const next = (redo ? future : past).current.pop();
    if (!next) return;
    (redo ? past : future).current.push(design);
    group.current = '';
    setDesign(next);

    setName('');
    if (!next.layers.some((l) => l.id === selected)) select(next.layers.at(-1)?.id);
  }
  function update(props: Partial<Layer>, key = '') {
    change(
      { ...design, layers: design.layers.map((l) => (l === active ? { ...l, ...props } : l)) },
      key && selected + key,
    );
  }
  function add(l: Layer) {
    const number = Math.max(0, ...design.layers.map(item => item.number ?? 0)) + 1;
    change({ ...design, layers: [...design.layers, { ...l, number }] });
    select(l.id);

  }
  function remove() {
    if (!active || active.locked) return;
    const layers = design.layers.filter((l) => l !== active);
    change({ ...design, layers });
    select(layers.at(-1)?.id);
  }
  const [dragIndex, setDragIndex] = useState<number>();
  const [dropIndex, setDropIndex] = useState<number>();
  function reorder(from: number, to: number) {
    const item = design.layers[from];
    if (!item || item.locked || from === to) return;
    const layers = [...design.layers];
    layers.splice(from, 1);
    layers.splice(to, 0, item);
    select(item.id);
    change({ ...design, layers });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (cropping) return;
      if ((e.target as HTMLElement).matches('input,textarea,select') || busy || gesture.current) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo(e.shiftKey);
      }
      if (ready && e.key === 'Delete') remove();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  async function preload(next: Design) {
    await Promise.all(next.layers.map(async l => {
      if (l.kind === 'image' && !scenes.includes(l.value) && !images.current.has(l.value))
        images.current.set(l.value, await loadImage(l.value));
    }));
  }
  async function load(next: Design, title = '') {
    setBusy(true);
    try {
      await preload(next);
      setReady(true);
      change(numbered(next));

      setName(title);
      select(next.layers.find(l => l.label === '卡名')?.id ?? next.layers.filter((l) => l.kind === 'text').sort((a, b) => b.size - a.size)[0]?.id);
    } catch {
      notify(t('图片读取失败'));
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    const title = name.trim() || t('我的卡片');
    if (saved.some((s) => s.name === title) && !confirm(t('覆盖同名模板？'))) return;
    setBusy(true);
    try {
      setSaved(await library('put', { name: title, design, preview: thumbnail(design, images.current) }));
      setName(title);
      setTab(0);
      notify(t('模板已保存到本机'));
    } catch {
      notify(t('保存失败，请检查浏览器存储空间'));
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    try {
      await downloadPng(canvas.current!, name.trim() || 'card');
    } catch {
      notify(t('导出失败，请重试。'));
    }
  }
  function upload(label: string, mode: 'add' | 'replace' | 'back') {
    return (
      <MediaUpload className="ds-upload" onFiles={async ([file]) => {
            setBusy(true);
            try {
              const url = await readDataUrl(file);
              const img = await loadImage(url);
              if (mode === 'back') change({ ...design, back: url });
              else {
                images.current.set(url, img);
                if (mode === 'replace') update({ value: url, crop: undefined });
                else {
                  const s = Math.min(W / img.width, H / img.height);
                  add(layer('image', { value: url, w: img.width * s, h: img.height * s }));
                }
              }
            } catch {
              notify(t('图片读取失败'));
            } finally {
              setBusy(false);
            }
      }}>
        <ImagePlus />
        {t(label)}
      </MediaUpload>
    );
  }
  function point(e: PointerEvent, rect: DOMRect, box: ReturnType<typeof designBounds>) {
    return {
      x: box.x + ((e.clientX - rect.left) * box.w) / rect.width,
      y: box.y + ((e.clientY - rect.top) * box.h) / rect.height,
    };
  }
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!ready || e.button !== 0 || gesture.current) return;
    const rect = canvas.current!.getBoundingClientRect();
    const { x, y } = point(e, rect, bounds);
    const mode = (e.target as HTMLElement).dataset.action || 'move';
    const target = mode === 'move' ? pickLayer(design, images.current, x, y) : active;
    select(target?.id);
    if (!target || target.locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { start: design, target, mode, x, y, rect };
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = designBounds(g.start);
    const l = g.target,
      { x, y } = point(e, g.rect, box);
    const dx = x - l.x,
      dy = y - l.y,
      u = g.x - l.x,
      v = g.y - l.y;
    const patch =
      g.mode === 'scale'
        ? { scale: clamp((l.scale * Math.hypot(dx, dy)) / Math.max(1, Math.hypot(u, v)), 0.05, 4) }
        : g.mode === 'rotate'
          ? {
              angle: Math.round(
                ((l.angle + ((Math.atan2(dy, dx) - Math.atan2(v, u)) * 180) / Math.PI + 540) % 360) - 180,
              ),
            }
          : { x: clamp(Math.round(l.x + x - g.x), box.x, box.x + box.w),
              y: clamp(Math.round(l.y + y - g.y), box.y, box.y + box.h) };
    setDesign({ ...g.start, layers: g.start.layers.map((item) => (item === l ? { ...l, ...patch } : item)) });
  }
  function end() {
    const g = gesture.current;
    gesture.current = null;
    if (g && g.start !== design) {
      remember(g.start);
      group.current = '';
      setDesign({ ...design });
    }
  }
  function slider(
    label: string,
    value: number,
    min: number,
    max: number,
    unit: string,
    set: (n: number) => void,
  ) {
    return (
      <Label className="ds-range">
        {t(label)}
        <output>
          {Math.round(value)}
          {unit}
        </output>
        <RangeSlider aria-label={t(label)}
          min={min}
          max={max}
          value={Math.round(value)}
          onValueChange={next => set(next)}
        />
      </Label>
    );
  }
  function icon(label: string, Icon: typeof Type, click: () => void, disabled = false) {
    return (
      <Button size="icon" title={t(label)} aria-label={t(label)} disabled={disabled} onClick={click}>
        <Icon />
      </Button>
    );
  }
  return (
    <StudioSidebar
      as="main" title={t('多图层制卡')} className="ds"
      inert={busy}
      onBlur={() => (group.current = '')}
      onPointerUp={() => (group.current = '')}
    >
      {cropping && source && (
        <LayerCrop image={source} initial={active.crop} onCancel={() => setCropping(false)}
          onApply={box => {
            update(cropLayer(active, source, box));
            setCropping(false);
          }} />
      )}
      <header>
        <Button onClick={onCancel}>{t('取消')}</Button>
        <Button variant="default" className="ds-primary" disabled={!ready} onClick={() => onDone(design, canvas.current!.toDataURL())}>
          <Check />{t('完成编辑')}
        </Button>
        {icon('撤销', Undo2, () => undo(), !past.current.length)}
        {icon('重做', Redo2, () => undo(true), !future.current.length)}
        <Input
          aria-label={t('模板名称')}
          placeholder={t('未命名卡片')}
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
        />
        <Button disabled={!ready} onClick={save}>
          <Save />
          {t('保存模板')}
        </Button>
        <Button disabled={!ready} onClick={download}>
          <Download />
          {t('导出 PNG')}
        </Button>
      </header>
      <StageControls toolsRef={toolsRef} />
      <aside>
        {design.layers.some(l => l.kind === 'text' && l.label) && (
          <div className="ds-fields">
            {design.layers.filter(l => l.kind === 'text' && l.label).map(l => (
              <Label key={l.id}>{t(l.label!)}
                <Input value={l.value} disabled={l.locked} onFocus={() => select(l.id)}
                  onChange={e => change({ ...design, layers: design.layers.map(item =>
                    item === l ? { ...item, value: e.target.value } : item) }, l.id + 'text')} />
              </Label>
            ))}
          </div>
        )}
        <Tabs value={String(tab)} onValueChange={value => setTab(Number(value))} className="grid gap-2">
        <TabsList asChild><nav aria-label={t('多图层制卡')}>
          {['模板库', '素材库', '图层'].map((s, i) => (
            <TabsTrigger key={s} value={String(i)} className="data-[state=active]:bg-studio-line">
              {t(s)}
            </TabsTrigger>
          ))}
        </nav></TabsList>
        <TabsContent value="0">
            {!!saved.length && (
              <>
                <h3>{t('我的模板')}</h3>
                {saved.map((s) => (
                  <div className="ds-row" key={s.name}>
                    <Button className="ds-item" onClick={() => load(s.design, s.name)}>
                      <img width="26" src={s.preview} />
                      <span>{s.name}</span>
                    </Button>
                    {icon('删除模板', Trash2, async () => {
                      if (confirm(t('删除模板？') + s.name))
                        try {
                          setSaved(await library('delete', s));
                        } catch {
                          notify(t('删除失败'));
                        }
                    })}
                  </div>
                ))}
              </>
            )}
            <h3>
              <LayoutTemplate />
              {t('内置模板')}
            </h3>
            <div className="ds-grid">
              {[2, 0, 1, 3].map(i => (
                <Button key={styles[i]} onClick={() => load(starter(i))}>
                  <img src={presets[i] ?? strikePreview} />
                  {t(styles[i])}
                </Button>
              ))}
            </div>
        </TabsContent>
        <TabsContent value="1">
            <h3>{t('添加素材')}</h3>
            {upload('上传图片', 'add')}
          {source && !active.locked && icon('框选裁剪', Crop, () => setCropping(true))}
            <div className="ds-grid">
              {scenes.map((s, i) => (
                <Button
                  key={s}
                  onClick={() => {
                    if (active?.kind === 'image' && !active.locked) {
                      update({ value: s, crop: undefined });

                    } else add(layer('image', { value: s, w: 540, h: 540 }));
                  }}
                >
                  <img src={gallery[i]} alt="" />
                  {t(s)} {i + 1}
                </Button>
              ))}
            </div>
            <small>{t('选中插画可替换素材')}</small>
        </TabsContent>
        <TabsContent value="2">
        <h3>
          <Layers />
          {t('图层')} · {design.layers.length}
        </h3>
        <div className="ds-row">
          {icon('添加文字', Type, () => add(layer('text', { value: t('新文字'), w: 480, h: 62 })))}
          {icon('添加色块', Square, () => add(layer('panel')))}
          {icon('添加星芒', Star, () => add(layer('star')))}
          {upload('上传图片', 'add')}
          {source && !active.locked && icon('框选裁剪', Crop, () => setCropping(true))}
        </div>
        <small>{t('上层遮住下层，透明处可透出。拖动图层名称调整顺序。')}</small>
        {[...design.layers].reverse().map((l, row) => {
          const position = design.layers.length - row - 1;
          const Icon = symbols[l.kind];
          return (
            <div className="ds-row" key={l.id} data-active={l === active}
              data-drop={dragIndex !== undefined && dropIndex === position && dragIndex !== position
                ? (dragIndex < position ? 'above' : 'below') : undefined}
              onDragOver={e => {
                if (dragIndex === undefined) return;
                e.preventDefault();
                setDropIndex(position);
              }}
              onDrop={e => {
                if (dragIndex === undefined) return;
                e.preventDefault();
                reorder(dragIndex, position);
                setDragIndex(undefined);
                setDropIndex(undefined);
              }}
            >
              <Button
                className="ds-item"
                draggable={!l.locked}
                onDragStart={e => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', l.id);
                  setDragIndex(position);
                }}
                onDragEnd={() => {
                  setDragIndex(undefined);
                  setDropIndex(undefined);
                }}
                onClick={() => select(l.id)}
              >
                <Icon />
                <span>{t('图层')} {l.number} · {l.label && t(l.label)}{l.kind === 'text' ? (l.label ? ' · ' : '') + l.value : !l.label && t(labels[l.kind])}</span>
              </Button>
              {icon(l.hidden ? '显示' : '隐藏', l.hidden ? EyeOff : Eye, () =>
                change({
                  ...design,
                  layers: design.layers.map((a) => (a === l ? { ...l, hidden: !l.hidden } : a)),
                }),
              )}
              {icon(l.locked ? '解锁' : '锁定', l.locked ? Lock : Unlock, () =>
                change({
                  ...design,
                  layers: design.layers.map((a) => (a === l ? { ...l, locked: !l.locked } : a)),
                }),
              )}
            </div>
          );
        })}
        </TabsContent>
        </Tabs>
      </aside>
      {createPortal(<section className="ds-stage" inert={busy || !ready}>
        <div
          className="ds-board"
          data-fixed={bounds.fixed}
          style={{ aspectRatio: bounds.w / bounds.h, width: `min(86cqw, ${84 * bounds.w / bounds.h}cqh)` }}
          onPointerDown={begin}
          onPointerMove={drag}
          onLostPointerCapture={end}
        >
          <canvas width={bounds.w} height={bounds.h} ref={canvas} />
          {active && !active.hidden && active.opacity > 0 && !active.locked && (
            <div
              className="ds-selection"
              style={{
                left: percent((active.x - bounds.x) / bounds.w),
                top: percent((active.y - bounds.y) / bounds.h),
                width: percent((active.w * active.scale) / bounds.w),
                height: percent((active.h * active.scale) / bounds.h),
                transform: 'translate(-50%,-50%) rotate(' + active.angle + 'deg)',
              }}
            >
              <Button size="icon" data-action="rotate" title={t('旋转')}>
                <RotateCw />
              </Button>
              <Button size="icon" data-action="scale" title={t('缩放')}>
                <Maximize2 />
              </Button>
            </div>
          )}
        </div>
      </section>, stage)}
      <aside>
        {active && (
          <>
            <h3>
              {t('图层')} {active.number} / {t(active.label ?? labels[active.kind])}
            </h3>
            <div className="ds-row">
              {icon('上移', ArrowUp, () => reorder(index, index + 1), active.locked || index === design.layers.length - 1)}
              {icon('下移', ArrowDown, () => reorder(index, index - 1), active.locked || !index)}
              {icon('复制', Copy, () =>
                add({ ...active, id: layer(active.kind).id, locked: false, y: Math.min(active.y + 24, H) }),
              )}
              {icon('删除', Trash2, remove, active.locked)}
            </div>
            {active.locked ? (
              <Button onClick={() => update({ locked: false })}>
                <Unlock />
                {t('解锁')}
              </Button>
            ) : (
              <>
                {source && <Button onClick={() => setCropping(true)}><Crop />{t('框选裁剪')}</Button>}
                {active.kind === 'image' && upload('替换插画', 'replace')}
                {active.kind === 'text' && (
                  <>
                    <Textarea
                      aria-label={t('文字')}
                      value={active.value}
                      onChange={(e) =>
                        update(
                          { value: e.target.value, h: e.target.value.split('\n').length * active.size * 1.4 },
                          'text',
                        )
                      }
                    />
                    <div className="ds-row">
                      <Select
                        aria-label={t('字体')}
                        value={active.font}
                        onValueChange={next => update({ font: next })}
                      >
                        {['serif', 'sans-serif', 'monospace', 'KaiTi, serif', 'SimSun, serif'].map((f, i) => (
                          <SelectItem key={f} value={f}>
                            {t(['衬线体', '无衬线体', '等宽体', '楷体', '宋体'][i])}
                          </SelectItem>
                        ))}
                      </Select>
                      <Button aria-pressed={active.bold} onClick={() => update({ bold: !active.bold })}>
                        <b>B</b>
                      </Button>
                    </div>
                    {slider('字号', active.size, 10, 160, ' px', (size) =>
                      update({ size, h: active.value.split('\n').length * size * 1.4 }, 'size'),
                    )}
                  </>
                )}
                {active.kind !== 'image' && (
                  <Label>
                    {t('颜色')}
                    <Input
                      type="color"
                      value={active.color}
                      onChange={(e) => update({ color: e.target.value }, 'color')}
                    />
                  </Label>
                )}
                {slider('不透明度', active.opacity * 100, 0, 100, '%', (v) =>
                  update({ opacity: v / 100 }, 'opacity'),
                )}
                {slider('缩放', active.scale * 100, 5, 400, '%', (v) => update({ scale: v / 100 }, 'scale'))}
                {slider('旋转', active.angle, -180, 180, '°', (angle) => update({ angle }, 'angle'))}
                {active.kind !== 'star' && (
                  <div className="ds-row">
                    {(['w', 'h'] as const)
                      .filter((k) => k === 'w' || active.kind !== 'text')
                      .map((k) => (
                        <Label key={k}>
                          {t(k === 'w' ? '宽' : '高')}
                          <Input
                            type="number"
                            min={32}
                            max={2500}
                            value={Math.round(active[k])}
                            onChange={(e) => update({ [k]: clamp(+e.target.value, 32, 2500) }, k)}
                          />
                        </Label>
                      ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
        <h3>
          <Sparkles />
          {t('材质')}
        </h3>
        <Select
          aria-label={t('材质')}
          value={design.foil}
          onValueChange={next => change({ ...design, foil: next as Design['foil'] })}
        >
          {Object.values(PRESETS).map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {t(p.label)}
            </SelectItem>
          ))}
        </Select>
        {design.foil !== 'normal' &&
          slider('强度', design.strength * 100, 0, 200, '%', (v) =>
            change({ ...design, strength: v / 100 }, 'foil'),
          )}
        <LightingControls value={design} onChange={patch => change({ ...design, ...patch })} />
        <small>{t('动态效果仅在 3D 预览中显示')}</small>
        <h3>{t('卡片设置')}</h3>
          {bounds.fixed && <Label>
            {t('背景色')}
            <Input
              type="color"
              value={design.background}
              onChange={(e) => change({ ...design, background: e.target.value }, 'bg')}
            />
          </Label>}
        {upload('上传背面', 'back')}
        {design.back && (
          <Button onClick={() => change({ ...design, back: undefined })}>{t('恢复默认背面')}</Button>
        )}
      </aside>
      {message && <div role="status">{message}</div>}
    </StudioSidebar>
  );
}
import MediaUpload from '@/components/MediaUpload';
