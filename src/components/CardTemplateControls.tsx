import { useEffect, useState, type FormEvent } from 'react';
import {
  CARD_LAYERS, DEFAULT_LAYER,
  type CardLayer, type CardLayerId, type LayerPlacement, type TemplateSettings,
} from '../data/cardTemplate';

const placements: { key: keyof LayerPlacement; label: string; min: number; max: number }[] = [
  { key: 'x', label: '水平', min: -100, max: 100 },
  { key: 'y', label: '垂直', min: -100, max: 100 },
  { key: 'scale', label: '缩放', min: 5, max: 300 },
];

type Props = {
  applied: boolean;
  settings: TemplateSettings;
  onChange: (settings: TemplateSettings) => void;
  onApply: (settings: TemplateSettings) => Promise<void>;
  onReset: () => void;
};

function LayerThumbnail({ file, fallback }: { file?: File; fallback?: string }) {
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  if (!file && !fallback) return null;
  return <img src={file ? preview || undefined : fallback} alt="" />;
}

export default function CardTemplateControls({ applied, settings, onChange, onApply, onReset }: Props) {
  const [busy, setBusy] = useState(false);
  const [validationError, setValidationError] = useState('');
  const { card_name, energy_cost, card_type, description, frame, layered, layers } = settings;

  function updateLayer(id: CardLayerId, layer: CardLayer) {
    onChange({ ...settings, layers: { ...layers, [id]: layer } });
  }

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = layered ? CARD_LAYERS.filter(({ id, required, source }) => {
      if (!required) return false;
      const layer = layers[id] ?? DEFAULT_LAYER;
      return layer.hidden || (layer.source === 'default' && !source);
    }) : [];
    if (missing.length) {
      setValidationError(`请先设置必需素材：${missing.map(({ label }) => label).join('、')}`);
      return;
    }
    setValidationError('');
    setBusy(true);
    try {
      await onApply(settings);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card-template" onSubmit={apply}>
      <label>
        卡牌名称（可选）
        <input value={card_name} onChange={(event) => onChange({ ...settings, card_name: event.currentTarget.value })} maxLength={30} />
      </label>
      <label>
        能量费用（可选）
        <input value={energy_cost} onChange={(event) => onChange({ ...settings, energy_cost: event.currentTarget.value })} maxLength={3} />
      </label>
      <label>
        卡牌类型（可选）
        <input value={card_type} onChange={(event) => onChange({ ...settings, card_type: event.currentTarget.value })} maxLength={16} />
      </label>
      <label>
        效果描述（可选）
        <input value={description} onChange={(event) => onChange({ ...settings, description: event.currentTarget.value })} maxLength={64} />
      </label>
      <button type="button" className="controls__btn controls__btn--ghost" aria-expanded={layered}
        onClick={() => onChange({ ...settings, layered: !layered })}>
        {layered ? '切回单卡框' : '多图层素材'}
      </button>
      {layered ? (
        <div className="card-template__layers">
          {CARD_LAYERS.map(({ id, label, source, required, target }) => {
            const layer = layers[id] ?? DEFAULT_LAYER;
            const file = layer.source === 'default' ? undefined : layer.source;
            return (
              <details className="card-template__layer" key={id}>
                <summary>
                  {!layer.hidden && <LayerThumbnail file={file} fallback={source} />}
                  <strong>{label}</strong>
                  <small>{required ? '必需' : '可选'} · {target === 'front' ? '正面' : '背面'}</small>
                  <span title={file?.name}>{layer.hidden ? '已隐藏' : file?.name ?? (source ? '默认素材' : '待设置')}</span>
                </summary>
                <div className="card-template__layer-actions">
                  <label className="controls__btn controls__btn--ghost card-controls__upload">
                    上传{label}
                    <input type="file" accept="image/png,image/webp" aria-label={`上传${label}`}
                      onChange={(event) => {
                        const selected = event.currentTarget.files?.[0];
                        if (selected) updateLayer(id, { ...layer, hidden: false, source: selected });
                        event.currentTarget.value = '';
                      }} />
                  </label>
                  <button type="button" className="controls__btn controls__btn--ghost"
                    onClick={() => updateLayer(id, DEFAULT_LAYER)}>恢复默认</button>
                  <button type="button" className="controls__btn controls__btn--ghost"
                    disabled={required}
                    onClick={() => updateLayer(id, { ...layer, hidden: !layer.hidden })}>
                    {layer.hidden ? '显示' : '隐藏'}
                  </button>
                </div>
                {!layer.hidden && (
                  <div className="card-template__placements">
                    {placements.map(({ key, label: axis, min, max }) => (
                      <label key={key}>
                        <span>{axis} {layer[key]}%</span>
                        <input type="range" min={min} max={max} value={layer[key]} aria-label={`${label}${axis}`}
                          onChange={(event) => updateLayer(id, { ...layer, [key]: Number(event.currentTarget.value) })} />
                      </label>
                    ))}
                  </div>
                )}
              </details>
            );
          })}
        </div>
      ) : <>
        <label className="controls__btn controls__btn--ghost card-controls__upload">
          {frame ? '更换卡框' : '上传透明卡框'}
          <input type="file" accept="image/png,image/webp" aria-label="上传透明卡框"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) onChange({ ...settings, frame: file });
              event.currentTarget.value = '';
            }} />
        </label>
        {frame && (
          <button type="button" className="controls__btn controls__btn--ghost" onClick={() => onChange({ ...settings, frame: undefined })}>
            使用默认卡框
          </button>
        )}
      </>}
      <button type="submit" className="controls__btn controls__btn--primary" disabled={busy}>
        {busy ? '正在合成…' : '应用卡片模板'}
      </button>
      {validationError && <p className="controls__hint controls__hint--warning" role="alert">{validationError}</p>}
      {applied && (
        <button type="button" className="controls__btn controls__btn--ghost" onClick={onReset}>恢复原图</button>
      )}
      {!layered && <p className="controls__hint" title={frame?.name}>
        {frame ? `卡框：${frame.name}` : '默认卡框：上方放图，下方放标题和说明。'}
      </p>}
    </form>
  );
}
