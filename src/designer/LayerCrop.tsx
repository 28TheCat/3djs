import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRef, useState, type PointerEvent } from 'react';
import { useLocale } from '../i18n';
import type { Layer } from './design';

type Box = NonNullable<Layer['crop']>;
type Props = {
  image: HTMLImageElement;
  initial?: Box;
  onCancel: () => void;
  onApply: (crop: Box) => void;
};

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

export default function LayerCrop({ image, initial, onCancel, onApply }: Props) {
  const { t } = useLocale();
  const { naturalWidth: w, naturalHeight: h } = image;
  const full: Box = [0, 0, w, h];
  const [box, setBox] = useState<Box>(initial ?? full);
  const [x, y, width, height] = box;
  const drag = useRef<{ id: number; mode: string; a: number; b: number; start: Box } | null>(null);


  function point(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return [clamp((e.clientX - r.left) * w / r.width, w), clamp((e.clientY - r.top) * h / r.height, h)];
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (drag.current || e.button !== 0) return;
    const [a, b] = point(e);
    const mode = (e.target as HTMLElement).dataset.mode ?? 'new';
    drag.current = { id: e.pointerId, mode, a, b, start: box };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const [u, v] = point(e);
    const [left, top, sw, sh] = g.start;
    if (g.mode === 'move') {
      setBox([clamp(left + u - g.a, w - sw), clamp(top + v - g.b, h - sh), sw, sh]);
      return;
    }
    const a = g.mode === 'new' ? g.a : left + (g.mode.endsWith('w') ? sw : 0);
    const b = g.mode === 'new' ? g.b : top + (g.mode.startsWith('n') ? sh : 0);
    if (a !== u && b !== v) setBox([Math.min(a, u), Math.min(b, v), Math.abs(a - u), Math.abs(b - v)]);
  }
  return (
    <Dialog open onOpenChange={open => { if (!open) onCancel(); }}>
    <DialogContent className="ds-crop"  aria-label={t('框选裁剪')}>
      <DialogTitle className="sr-only">{t('框选裁剪')}</DialogTitle>
      <strong>{t('框选裁剪')}</strong>
      <p>{t('拖动框选，拖动四角调整大小，拖动框内移动选区。')}</p>
      <div className="ds-crop-stage">
        <div className="ds-crop-image" style={{ width: 'min(94cqw, ' + 94 * w / h + 'cqh)', aspectRatio: w + '/' + h }}
          onPointerDown={start} onPointerMove={move}
          onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) drag.current = null; }}>
          <img src={image.src} alt="" draggable={false} />
          <div className="ds-crop-box" data-mode={width === w && height === h ? 'new' : 'move'}
            style={{ left: x / w * 100 + '%', top: y / h * 100 + '%', width: width / w * 100 + '%', height: height / h * 100 + '%' }}>
            {['nw', 'ne', 'sw', 'se'].map(mode => <i key={mode} data-mode={mode} style={{
              left: mode.endsWith('w') ? 0 : '100%', top: mode.startsWith('n') ? 0 : '100%', cursor: mode + '-resize',
            }} />)}
          </div>
        </div>
      </div>
      <footer>
        <output>{width} × {height} px</output>
        <Button onClick={() => setBox(full)}>{t('恢复原图')}</Button>
        <Button onClick={onCancel}>{t('取消')}</Button>
        <Button variant="default" className="ds-primary" onClick={() => onApply(box)}>{t('应用裁剪')}</Button>
      </footer>
    </DialogContent>
    </Dialog>
  );
}
