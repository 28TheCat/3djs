import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { drawCrop, type CropSettings } from '../data/cropCardImage';

type Props = {
  side: 'front' | 'back';
  source: string;
  defaultAspect: number;
  onApply: (url: string, aspect: number, side: 'front' | 'back') => void;
  onCancel: () => void;
};

export default function CardCropControls({ side, source, defaultAspect, onApply, onCancel }: Props) {
  const [settings, setSettings] = useState<CropSettings>({ aspect: defaultAspect, zoom: 1, x: 50, y: 50 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imageReady, setImageReady] = useState(false);
  const drag = useRef<{ pointerId: number; clientX: number; clientY: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const image = new Image();
    image.src = source;
    let cancelled = false;
    void image.decode().then(() => {
      if (cancelled) return;
      imageRef.current = image;
      setImageReady(true);
    }).catch(() => {
      if (!cancelled) setError('无法预览这张图片。');
    });
    return () => { cancelled = true; };
  }, [source]);

  useEffect(() => {
    if (!imageReady || !imageRef.current || !canvas.current) return;
    void drawCrop(imageRef.current, settings, canvas.current);
  }, [imageReady, settings]);

  function moveImage(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const preview = event.currentTarget;
    const width = imageRef.current?.naturalWidth ?? 1;
    const height = imageRef.current?.naturalHeight ?? 1;
    const aspect = settings.aspect || width / height;
    const cropWidth = Math.min(width, height * aspect) / settings.zoom;
    const cropHeight = cropWidth / aspect;
    const remainingX = width - cropWidth;
    const remainingY = height - cropHeight;
    const dx = (event.clientX - start.clientX) * cropWidth / preview.clientWidth;
    const dy = (event.clientY - start.clientY) * cropHeight / preview.clientHeight;
    const clamp = (value: number) => Math.max(0, Math.min(100, value));
    setSettings((current) => ({
      ...current,
      x: remainingX > 0 ? clamp(start.x - dx / remainingX * 100) : 50,
      y: remainingY > 0 ? clamp(start.y - dy / remainingY * 100) : 50,
    }));
  }

  async function apply() {
    setBusy(true);
    setError('');
    try {
      const output = document.createElement('canvas');
      if (!imageRef.current) throw new Error('图片仍在加载');
      await drawCrop(imageRef.current, settings, output);
      onApply(output.toDataURL('image/png'), output.width / output.height, side);
    } catch {
      setError('裁剪失败，请换一张图片。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card-crop" aria-label="裁剪卡图">
      <h2>裁剪{side === 'front' ? '正面' : '背面'}</h2>
      <p>直接拖动卡面调整画面位置</p>
      <canvas ref={canvas} aria-label="拖动调整裁剪位置"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || drag.current) return;
          drag.current = {
            pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY,
            x: settings.x, y: settings.y,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={moveImage}
        onLostPointerCapture={(event) => {
          if (drag.current?.pointerId === event.pointerId) drag.current = null;
        }}
      />
      <label>比例
        <select value={settings.aspect} onChange={(event) => setSettings({ ...settings, aspect: Number(event.currentTarget.value) })}>
          <option value={defaultAspect}>{side === 'back' ? '与正面相同' : '原图'}</option>
          {side === 'back' && <option value="0">背面原图</option>}
          <option value={63 / 88}>63:88 实体卡牌</option>
          <option value={2 / 3}>2:3 竖卡</option>
          <option value="1">1:1 方卡</option>
          <option value={3 / 2}>3:2 横卡</option>
        </select>
      </label>
      <label>缩放 {Math.round(settings.zoom * 100)}%
        <input type="range" min="1" max="3" step="0.05" value={settings.zoom}
          onChange={(event) => setSettings({ ...settings, zoom: Number(event.currentTarget.value) })} />
      </label>
      <label>水平位置
        <input type="range" min="0" max="100" value={settings.x}
          onChange={(event) => setSettings({ ...settings, x: Number(event.currentTarget.value) })} />
      </label>
      <label>垂直位置
        <input type="range" min="0" max="100" value={settings.y}
          onChange={(event) => setSettings({ ...settings, y: Number(event.currentTarget.value) })} />
      </label>
      <div className="controls__row">
        <button type="button" className="controls__btn controls__btn--ghost" onClick={onCancel}>取消</button>
        <button type="button" className="controls__btn controls__btn--primary" disabled={busy} onClick={apply}>
          {busy ? '正在裁剪…' : '应用裁剪'}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
