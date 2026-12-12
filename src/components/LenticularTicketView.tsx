import { type CSSProperties, type PointerEvent, useRef, useState } from 'react';
import { useRipGesture } from '../hooks/useRipGesture';
import './lenticular-ticket.css';

const MAX_ANGLE = 26;
const PREVIEW_ANGLE = 18;
const nightArt = `${import.meta.env.BASE_URL}tickets/moonline.webp`;
const duskArt = `${import.meta.env.BASE_URL}tickets/moonline-dusk.webp`;

export default function LenticularTicketView() {
  const [angle, setAngle] = useState(-PREVIEW_ANGLE);
  const [detached, setDetached] = useState(false);
  const ripZone = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; x: number; angle: number } | null>(null);
  const { active: tearing, progress } = useRipGesture({
    zoneRef: ripZone,
    enabled: !detached,
    ripDistancePx: 80,
    onComplete: () => setDetached(true),
  });

  function startTilt(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { pointerId: event.pointerId, x: event.clientX, angle };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveTilt(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const next = start.angle + (event.clientX - start.x) * 0.48;
    setAngle(Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, next)));
  }

  function endTilt(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  }

  const frame = Math.max(0, Math.min(1, (angle + 10) / 20));
  const tear = detached ? 1 : tearing ? progress : 0;
  const ticketStyle = {
    '--ticket-angle': `${-angle}deg`,
    '--frame-width': `${frame * 6}px`,
    '--glint-position': `${50 + angle * 1.7}%`,
    '--tear-distance': `${tear * 32}px`,
    '--tear-angle': `${tear * 8}deg`,
  } as CSSProperties;

  return (
    <section className="ticket-view" aria-labelledby="ticket-heading">
      <div className="studio-layout">
        <div className="ticket-stage studio-stage">
          <div className={`ticket-object${detached ? ' ticket-object--detached' : ''}`} style={ticketStyle}>
            <div
              className="ticket-main"
              onPointerDown={startTilt}
              onPointerMove={moveTilt}
              onLostPointerCapture={endTilt}
            >
              <div className="ticket-print-header">
                <strong>MOONLINE EXPRESS</strong>
                <span>单程车票</span>
              </div>
              <div className="ticket-art" aria-hidden="true">
                <img src={nightArt} alt="" draggable={false} />
                <img className="ticket-art-dusk" src={duskArt} alt="" draggable={false} />
              </div>
              <div className="ticket-print-footer">
                <strong>暮港 <span aria-hidden="true">⟶</span> 银湾</strong>
                <span>23:58 / 01 号车厢</span>
              </div>
            </div>
            <div className="ticket-stub" ref={ripZone} aria-hidden="true">
              <span className="ticket-stub-label">乘车副券</span>
              <strong>01<span>A</span></strong>
              <div className="ticket-barcode" />
              <span className="ticket-serial">ML • 002358</span>
            </div>
          </div>
        </div>

        <div className="studio-panel">
          <header className="ticket-intro">
            <h1 id="ticket-heading">月台来信</h1>
            <p>左右拖动票面，在月夜和赤霞之间切换。</p>
          </header>
          <div className="ticket-controls">
            <div className="ticket-angle">
              <button type="button" className="ticket-frame-button" aria-pressed={frame === 0} onClick={() => setAngle(-PREVIEW_ANGLE)}>月夜</button>
              <input
                type="range"
                min={-MAX_ANGLE}
                max={MAX_ANGLE}
                step={1}
                value={Math.round(angle)}
                aria-label="票面角度"
                aria-valuetext={frame === 0 ? '月夜' : frame === 1 ? '赤霞' : '画面交替'}
                onChange={(event) => setAngle(event.currentTarget.valueAsNumber)}
              />
              <button type="button" className="ticket-frame-button" aria-pressed={frame === 1} onClick={() => setAngle(PREVIEW_ANGLE)}>赤霞</button>
            </div>
            <button type="button" className="ticket-tear" onClick={() => setDetached(!detached)}>
              {detached ? '复原票根' : '撕下副券'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
