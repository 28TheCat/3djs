import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { useLocale } from '../i18n';
import { useState, type FormEvent } from 'react';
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
  const preview = useObjectUrl(file);
  if (!file && !fallback) return null;
  return <img src={file ? preview : fallback} alt="" />;
}

export default function CardTemplateControls({ applied, settings, onChange, onApply, onReset }: Props) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [missingLabels, setMissingLabels] = useState<string[]>([]);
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
      setMissingLabels(missing.map(({ label }) => label));
      return;
    }
    setMissingLabels([]);
    setBusy(true);
    try {
      await onApply(settings);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card-template" onSubmit={apply}>
      <Label>
        {t('卡牌名称（可选）')}
        <Input value={card_name} onChange={(event) => onChange({ ...settings, card_name: event.currentTarget.value })} maxLength={30} />
      </Label>
      <Label>
        {t('能量费用（可选）')}
        <Input value={energy_cost} onChange={(event) => onChange({ ...settings, energy_cost: event.currentTarget.value })} maxLength={3} />
      </Label>
      <Label>
        {t('卡牌类型（可选）')}
        <Input value={card_type} onChange={(event) => onChange({ ...settings, card_type: event.currentTarget.value })} maxLength={16} />
      </Label>
      <Label>
        {t('效果描述（可选）')}
        <Input value={description} onChange={(event) => onChange({ ...settings, description: event.currentTarget.value })} maxLength={64} />
      </Label>
      <Button variant="ghost" type="button" className="controls__btn" aria-pressed={layered}
        onClick={() => onChange({ ...settings, layered: !layered })}>
        {layered ? t('切回单卡框') : t('多图层素材')}
      </Button>
      {layered ? (
        <div className="card-template__layers">
          {CARD_LAYERS.map(({ id, label, source, required, target }) => {
            const layer = layers[id] ?? DEFAULT_LAYER;
            const file = layer.source === 'default' ? undefined : layer.source;
            return (
              <Collapsible className="card-template__layer" key={id}>
                <CollapsibleTrigger className="section-trigger flex w-full cursor-pointer items-center justify-start border-none bg-transparent px-0 text-left text-studio-text">
                  {!layer.hidden && <LayerThumbnail file={file} fallback={source} />}
                  <strong>{t(label)}</strong>
                  <small>{required ? t('必需') : t('可选')} · {target === 'front' ? t('正面') : t('背面')}</small>
                  <span title={file?.name}>{layer.hidden ? t('已隐藏') : file?.name ?? (source ? t('默认素材') : t('待设置'))}</span>
                </CollapsibleTrigger>
      <CollapsibleContent>
                <div className="card-template__layer-actions">
                  <Label className="controls__btn controls__btn--ghost card-controls__upload">
                    {t('上传')}{t(label)}
                    <Input type="file" accept="image/png,image/webp" aria-label={t('上传') + t(label)}
                      onChange={(event) => {
                        const selected = event.currentTarget.files?.[0];
                        if (selected) updateLayer(id, { ...layer, hidden: false, source: selected });
                        event.currentTarget.value = '';
                      }} />
                  </Label>
                  <Button variant="ghost" type="button" className="controls__btn"
                    onClick={() => updateLayer(id, DEFAULT_LAYER)}>{t('恢复默认')}</Button>
                  <Button variant="ghost" type="button" className="controls__btn"
                    disabled={required}
                    onClick={() => updateLayer(id, { ...layer, hidden: !layer.hidden })}>
                    {layer.hidden ? t('显示') : t('隐藏')}
                  </Button>
                </div>
                {!layer.hidden && (
                  <div className="card-template__placements">
                    {placements.map(({ key, label: axis, min, max }) => (
                      <Label key={key}>
                        <span>{t(axis)} {layer[key]}%</span>
                        <RangeSlider min={min} max={max} value={layer[key]} aria-label={`${t(label)} ${t(axis)}`}
                          onValueChange={next => updateLayer(id, { ...layer, [key]: next })} />
                      </Label>
                    ))}
                  </div>
                )}
              </CollapsibleContent></Collapsible>
            );
          })}
        </div>
      ) : <>
        <Label className="controls__btn controls__btn--ghost card-controls__upload">
          {frame ? t('更换卡框') : t('上传透明卡框')}
          <Input type="file" accept="image/png,image/webp" aria-label={t('上传透明卡框')}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) onChange({ ...settings, frame: file });
              event.currentTarget.value = '';
            }} />
        </Label>
        {frame && (
          <Button variant="ghost" type="button" className="controls__btn" onClick={() => onChange({ ...settings, frame: undefined })}>
            {t('使用默认卡框')}
          </Button>
        )}
      </>}
      <Button variant="default" type="submit" className="controls__btn" disabled={busy}>
        {busy ? t('正在合成…') : t('应用卡片模板')}
      </Button>
      {missingLabels.length > 0 && <p className="controls__hint controls__hint--warning" role="alert">{t('请先设置必需素材：')}{missingLabels.map(t).join(t('、'))}</p>}
      {applied && (
        <Button variant="ghost" type="button" className="controls__btn" onClick={onReset}>{t('恢复原图')}</Button>
      )}
      {!layered && <p className="controls__hint" title={frame?.name}>
        {frame ? t('卡框：') + frame.name : t('默认卡框：上方放图，下方放标题和说明。')}
      </p>}
    </form>
  );
}
