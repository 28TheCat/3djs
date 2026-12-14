import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectItem } from '@/components/ui/select';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { loadImage } from '../utils/imageIO';
import { drawGuide } from './CropGuide';
import { useLocale } from '../i18n';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { cropBounds, drawCrop, type CropSettings } from '../data/cropCardImage';


type Props = {
  source: string;
  title: string;
  initial?: CropSettings;
  ratios?: { value: number; label: string }[];
  longestSide?: number | 'native';
  applyLabel?: string;
  onApply: (canvas: HTMLCanvasElement, settings: CropSettings) => void | Promise<void>;
  onCancel: () => void;
};

const defaults = { aspect: 0, zoom: 1, x: 50, y: 50 };

export default function ImageCropper(props: Props) {
  return <CropSession key={props.source} {...props} />;
}

function CropSession({
  source,
  title,
  initial = defaults,
  ratios,
  longestSide = 'native',
  applyLabel,
  onApply,
  onCancel,
}: Props) {
  const { t } = useLocale();
  const [settings, setSettings] = useState<CropSettings>(initial);
  const options = ratios ?? [
    { value: 0, label: t('原图') },
    ...[
      [1, 1],
      [4, 3],
      [3, 4],
      [3, 2],
      [2, 3],
      [16, 9],
      [9, 16],
      [63, 88],
    ].map(([w, h]) => ({
      value: w / h,
      label: w + ' : ' + h,
    })),
  ];
  const [error, setError] = useState('');
  const [size, setSize] = useState('');
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imageReady, setImageReady] = useState(false);
  const drag = useRef<{ pointerId: number; clientX: number; clientY: number; x: number; y: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadImage(source)
      .then((image) => {
        if (cancelled) return;
        imageRef.current = image;
        setImageReady(true);
      })
      .catch(() => {
        if (!cancelled) setError('无法预览这张图片。');
      });
    return () => {
      cancelled = true;
    };
  }, [source]);

  useEffect(() => {
    if (!imageReady || !imageRef.current || !canvas.current) return;
    drawGuide(canvas.current, imageRef.current, settings);
    const area = cropBounds(imageRef.current, settings);
    const scale = longestSide === 'native' ? 1 : longestSide / Math.max(area.width, area.height);
    setSize([area.width, area.height].map((n) => Math.max(1, Math.round(n * scale))).join(' × '));
  }, [imageReady, settings, longestSide]);

  useEffect(() => {
    const preview = canvas.current;
    if (!preview) return;
    function zoom(event: WheelEvent) {
      event.preventDefault();
      if (drag.current) return;
      setSettings((current) => ({
        ...current,
        zoom: Math.max(1, Math.min(5, current.zoom - Math.sign(event.deltaY) * 0.1)),
      }));
    }
    preview.addEventListener('wheel', zoom, { passive: false });
    return () => preview.removeEventListener('wheel', zoom);
  }, []);

  function moveImage(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const preview = event.currentTarget;
    if (!imageRef.current) return;
    const { naturalWidth: width, naturalHeight: height } = imageRef.current;
    const { width: cropWidth, height: cropHeight } = cropBounds(imageRef.current, settings);
    const remainingX = width - cropWidth;
    const remainingY = height - cropHeight;
    const bounds = preview.getBoundingClientRect();
    const dx = ((event.clientX - start.clientX) * width) / bounds.width;
    const dy = ((event.clientY - start.clientY) * height) / bounds.height;
    const clamp = (value: number) => Math.max(0, Math.min(100, value));
    setSettings((current) => ({
      ...current,
      x: remainingX > 0 ? clamp(start.x + (dx / remainingX) * 100) : 50,
      y: remainingY > 0 ? clamp(start.y + (dy / remainingY) * 100) : 50,
    }));
  }

  async function apply() {
    setBusy(true);
    setError('');
    try {
      const output = document.createElement('canvas');
      if (!imageRef.current) throw new Error(t('图片仍在加载'));
      drawCrop(imageRef.current, settings, output, longestSide);
      await onApply(output, settings);
    } catch {
      setError('裁剪失败，请换一张图片。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="image-cropper" aria-label={title}>
      <div className="crop-preview">
        <canvas
          ref={canvas}
          aria-label={t('拖动调整裁剪位置')}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0 || drag.current) return;
            drag.current = {
              pointerId: event.pointerId,
              clientX: event.clientX,
              clientY: event.clientY,
              x: settings.x,
              y: settings.y,
            };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={moveImage}
          onLostPointerCapture={(event) => {
            if (drag.current?.pointerId === event.pointerId) drag.current = null;
          }}
        />
      </div>
      <div className="crop-controls">
        <h2>{title}</h2>
        <p>{t('拖动裁剪框调整位置，滚轮或滑块缩放。')}</p>
        {options.length > 1 && (
          <Label>
            {t('比例')}
            <Select
              value={settings.aspect}
              onValueChange={next => {
                drag.current = null;
                setSettings({ ...defaults, aspect: Number(next) });
              }}
            >
              {options.map((option) => (
                <SelectItem key={option.label} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </Label>
        )}
        <Label>
          {t('缩放')} {Math.round(settings.zoom * 100)}%
          <RangeSlider aria-label={t('缩放')}
            min={1}
            max={5}
            step={0.01}
            value={settings.zoom}
            onValueChange={next => setSettings({ ...settings, zoom: next })}
          />
        </Label>
        <Label>
          {t('水平位置')}
          <RangeSlider aria-label={t('水平位置')}
            min={0}
            max={100}
            value={settings.x}
            onValueChange={next => setSettings({ ...settings, x: next })}
          />
        </Label>
        <Label>
          {t('垂直位置')}
          <RangeSlider aria-label={t('垂直位置')}
            min={0}
            max={100}
            value={settings.y}
            onValueChange={next => setSettings({ ...settings, y: next })}
          />
        </Label>
        <div className="crop-meta">
          <output>{size && size + ' px'}</output>
          <Button type="button" onClick={() => setSettings({ ...defaults, aspect: settings.aspect })}>
            {t('重置')}
          </Button>
        </div>
        <div className="controls__row">
          <Button variant="ghost" type="button" className="controls__btn" onClick={onCancel}>
            {t('取消')}
          </Button>
          <Button variant="default"
            type="button"
            className="controls__btn"
            disabled={busy || !imageReady}
            onClick={apply}
          >
            {busy ? t('正在裁剪…') : (applyLabel ?? t('应用裁剪'))}
          </Button>
        </div>
        {error && <p role="alert">{t(error)}</p>}
      </div>
    </section>
  );
}
