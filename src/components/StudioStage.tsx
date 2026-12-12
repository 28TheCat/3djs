import { createPortal } from 'react-dom';
import { standLabels, type StandStyle } from '../data/standStyles';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { FlipHorizontal, Layers, Maximize2, Minimize2, Minus, Plus, RotateCcw, Scan } from 'lucide-react';
import { useLocale } from '../i18n';

type StageProps = {
  title: string;
  sidebar: HTMLDivElement | null;
  children: ReactNode;
  stand?: StandStyle;
  zoomContentOnly?: boolean;
  defaultZoom?: number;
  onStandChange?: (style: StandStyle) => void;
  flipped?: boolean;
  onFlip?: () => void;
};

export default function StudioStage({ sidebar, title, children, stand, onStandChange, zoomContentOnly, defaultZoom = 90, flipped, onFlip }: StageProps) {
  const { t } = useLocale();
  const frame = useRef<HTMLDivElement>(null);
  const [normalZoom, setNormalZoom] = useState(defaultZoom);
  const [expandedZoom, setExpandedZoom] = useState(100);
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const zoom = fullscreen || expanded ? expandedZoom : normalZoom;
  const setZoom = fullscreen || expanded ? setExpandedZoom : setNormalZoom;
  useEffect(() => {
    const stage = frame.current!;
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === stage);
    }
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    const stage = frame.current;
    if (!stage) return;
    if (document.fullscreenElement === stage) {
      await document.exitFullscreen();
      return;
    }
    setExpandedZoom(100);
    try {
      await stage.requestFullscreen();
    } catch {
      // Embedded browsers may only allow an in-page preview.
      setExpanded(value => !value);
    }
  }
  useEffect(() => {
    if (!expanded) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [expanded]);

  function toggleExpanded() {
    if (fullscreen) return toggleFullscreen();
    if (!expanded) setExpandedZoom(100);
    setExpanded(!expanded);
  }

  const expandButton = (
      <button
        className="preview-expand"
        title={t(fullscreen ? '退出全屏' : expanded ? '退出预览' : '展开预览')}
        aria-pressed={expanded || fullscreen}
        onClick={toggleExpanded}
      >
        {expanded || fullscreen ? <Minimize2 /> : <Maximize2 />}
      </button>
  );
  const tools = (
      <div className="preview-tools" role="group" aria-label={t('显示比例')}>
        <button title={t('缩小')} disabled={zoom <= 50} onClick={() => setZoom(Math.max(50, zoom - 10))}>
          <Minus />
        </button>
        <output>{zoom}%</output>
        <button title={t('放大')} disabled={zoom >= 200} onClick={() => setZoom(Math.min(200, zoom + 10))}>
          <Plus />
        </button>
        <button
          title={t(fullscreen ? '退出全屏' : '全屏展示')}
          aria-label={t(fullscreen ? '退出全屏' : '全屏展示')}
          aria-pressed={fullscreen}
          onClick={toggleFullscreen}
        >
          <Scan />
        </button>
        <button title={t('重置视图')} onClick={() => setZoom(fullscreen || expanded ? 100 : defaultZoom)}>
          <RotateCcw />
        </button>
        {!expanded && !fullscreen && expandButton}
        {onStandChange && (
          <label className="stand-picker">
            <span>{t('底座')}</span>
            <select aria-label={t('底座')} value={stand} onChange={e => onStandChange(e.target.value as StandStyle)}>
              {Object.entries(standLabels).map(([id, label]) => (
                <option key={id} value={id}>{t(label)}</option>
              ))}
            </select>
          </label>
        )}
      </div>
  );
  return (
    <div ref={frame} className={expanded ? 'preview-frame is-expanded' : 'preview-frame'}>
      <div className={stand && stand !== 'none' ? 'preview-content with-stand' : 'preview-content'}
        style={zoomContentOnly ? { '--content-zoom': zoom / 100 } as CSSProperties : { scale: zoom / 100 }}>
        {children}
      </div>
      <div className="preview-caption">
        <Layers size={18} />
        {t(title)}
      </div>
      {(fullscreen || expanded) && expandButton}
      {sidebar && createPortal(tools, sidebar)}
      {onFlip && <FloatingFlip flipped={!!flipped} onFlip={onFlip} />}
    </div>
  );
}

function FloatingFlip({ flipped, onFlip }: { flipped: boolean; onFlip: () => void }) {
  const { t } = useLocale();
  const [position, setPosition] = useState<{ x: number; y: number }>();
  const drag = useRef<{ id: number; x: number; y: number; dx: number; dy: number } | null>(null);
  const moved = useRef(false);
  const label = t(flipped ? '显示正面' : '翻看背面');

  return (
    <button
      type="button"
      className="flip-toggle"
      title={label}
      aria-label={label}
      aria-pressed={flipped}
      style={position && {
        left: 'clamp(30px, ' + position.x + '%, 100% - 30px)',
        top: 'clamp(30px, ' + position.y + '%, 100% - 30px)',
      }}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        moved.current = false;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY,
          dx: rect.left + rect.width / 2 - e.clientX, dy: rect.top + rect.height / 2 - e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        const start = drag.current;
        if (!start || start.id !== e.pointerId) return;
        if (!moved.current && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return;
        moved.current = true;
        const bounds = e.currentTarget.parentElement!.getBoundingClientRect();
        const percent = (n: number, size: number) => 100 * Math.max(30, Math.min(size - 30, n)) / size;
        setPosition({
          x: percent(e.clientX + start.dx - bounds.left, bounds.width),
          y: percent(e.clientY + start.dy - bounds.top, bounds.height),
        });
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onClick={e => {
        if (!moved.current || e.detail === 0) onFlip();
      }}
    >
      <FlipHorizontal />
    </button>
  );
}
