import { Button } from '@/components/ui/button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import CardViewer from '../components/CardViewer';
import { useDragRotation } from '../hooks/useDragRotation';
import { DEFAULT_CARD_BACK } from '../data/cardAssets';
import { getCardSize } from '../data/cardSize';
import { PRESETS } from '../data/cardPresets';
import { useLocale } from '../i18n';
import { type Design } from './design';

export function Preview({ source, design }: { source: HTMLCanvasElement; design: Design }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const flip = useCallback(() => setFlipped((v) => !v), []);
  const drag = useDragRotation({ hostRef, mouseHover: true, onTouchTap: flip });
  const { t } = useLocale();
  const [texture] = useState(() => {
    const tex = new CanvasTexture(source);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  });
  useEffect(() => {
    texture.needsUpdate = true;
  }, [texture, design.layers, design.background]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <>
      <div className="card-render-surface" ref={hostRef}>
        <CardViewer
          wallpaperIdleMotion={false}
          flipped={flipped}
          onRequestFlip={flip}
          drag={drag}
          preset={PRESETS[design.foil]}
          intensity={{ foilScale: design.strength, speedScale: 1, exposure: design.exposure }}
          frontUrl={texture}
          backUrl={design.back ?? DEFAULT_CARD_BACK}
          cardSize={getCardSize(source.width / source.height, 1)}
          cornerRadius={0.04}
          exterior={false}
        />
      </div>
      <Button className="ds-flip" onClick={flip}>
        {t(flipped ? '显示正面' : '翻转卡片')}
      </Button>
    </>
  );
}
