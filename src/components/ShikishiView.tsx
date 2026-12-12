import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react';
import './shikishi.css';

const ART = `${import.meta.env.BASE_URL}shikishi/deepwater.webp`;
const FOIL_COLORS = ['#f9d68a', '#b1faf5', '#c3b1ff', '#f9a9c7', '#f4f4e0'];
const CANVAS_SIZE = 768;
const TILT_LIMIT = 22;
const clampTilt = (angle: number) => Math.max(-TILT_LIMIT, Math.min(TILT_LIMIT, angle));

type Pose = { x: number; y: number };
const REST: Pose = { x: -4, y: -7 };

export default function ShikishiView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const wake = useRef<(shake?: boolean) => void>(() => {});
  const [pose, setPose] = useState(REST);
  const target = useRef(REST);
  const [file, setFile] = useState<File | null>(null);
  const [art, setArt] = useState(ART);
  const [error, setError] = useState('');
  const [crop, setCrop] = useState({ x: 50, y: 50, zoom: 1 });

  useEffect(() => {
    setError('');
    setArt(ART);
    setCrop({ x: 50, y: 50, zoom: 1 });
    if (!file) return;
    const url = URL.createObjectURL(file);
    const preview = new Image();
    let active = true;
    preview.src = url;
    void preview.decode().then(() => {
      if (active) setArt(url);
    }).catch(() => {
      if (active) setError('无法读取这张图片，请重新选择。');
    });
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const flakes = Array.from({ length: 100 }, (_, index) => ({
      x: 0.025 + Math.random() * 0.95,
      y: 0.85 + Math.random() * 0.13,
      floor: 0.86 + Math.random() * 0.12,
      vx: 0,
      vy: 0,
      spin: Math.random() * 4 - 2,
      angle: Math.random() * Math.PI,
      radius: 1.4 + Math.random() * 3.1,
      color: FOIL_COLORS[index % FOIL_COLORS.length],
    }));
    let request = 0;
    let previous = 0;
    let activeUntil = 0;

    function draw(context: CanvasRenderingContext2D, dt: number) {
      context.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const tilt = target.current;
      const gravityX = (tilt.y - REST.y) * 0.015;
      const gravityY = 0.66 + tilt.x * 0.009;
      const dragFactor = Math.exp(-dt * 2.1);
      for (const flake of flakes) {
        flake.vx = (flake.vx + gravityX * dt) * dragFactor;
        flake.vy = (flake.vy + gravityY * dt) * dragFactor;
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;
        if (flake.x < 0.014 || flake.x > 0.986) {
          flake.x = Math.max(0.014, Math.min(0.986, flake.x));
          flake.vx *= -0.42;
        }
        if (flake.y > flake.floor || flake.y < 0.014) {
          flake.y = Math.max(0.014, Math.min(flake.floor, flake.y));
          flake.vy *= -0.29;
          flake.vx *= 0.97;
        }
        const speed = Math.abs(flake.vy) + Math.abs(flake.vx);
        flake.angle += flake.spin * speed * dt * 4;

        context.save();
        context.translate(flake.x * CANVAS_SIZE, flake.y * CANVAS_SIZE);
        context.rotate(flake.angle);
        context.globalAlpha = 0.57 + Math.abs(Math.cos(flake.angle)) * 0.4;
        context.fillStyle = flake.color;
        context.beginPath();
        context.moveTo(0, -flake.radius);
        context.lineTo(flake.radius * 0.74, 0);
        context.lineTo(0, flake.radius);
        context.lineTo(-flake.radius * 0.74, 0);
        context.fill();
        context.restore();
      }
    }

    function tick(now: number) {
      request = 0;
      const dt = previous ? Math.min((now - previous) / 1000, 0.04) : 0;
      previous = now;
      if (ctx) draw(ctx, reduceMotion.matches ? 0 : dt);
      if (!reduceMotion.matches && now < activeUntil) request = requestAnimationFrame(tick);
      else previous = 0;
    }

    wake.current = (shake = false) => {
      if (shake) {
        for (const flake of flakes) {
          if (reduceMotion.matches) {
            flake.x = 0.04 + Math.random() * 0.92;
            flake.y = 0.15 + Math.random() * 0.81;
          } else {
            flake.vx = (Math.random() - 0.5) * 1.5;
            flake.vy = -0.5 - Math.random() * 1.9;
          }
        }
      }
      activeUntil = performance.now() + 4200;
      if (!request) request = requestAnimationFrame(tick);
    };
    draw(ctx, 0);

    return () => {
      cancelAnimationFrame(request);
      wake.current = () => {};
    };
  }, []);

  function applyPose(next: Pose) {
    target.current = next;
    setPose(next);
    wake.current();
  }

  function startTilt(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveTilt(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    applyPose({
      x: clampTilt(REST.x + (start.y - event.clientY) * 0.28),
      y: clampTilt(REST.y + (event.clientX - start.x) * 0.28),
    });
  }

  function endTilt(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    applyPose(REST);
  }

  const style = {
    '--shikishi-x': `${pose.x}deg`,
    '--shikishi-y': `${pose.y}deg`,
    '--shikishi-shine': `${50 + pose.y * 1.7}%`,
  } as CSSProperties;

  return (
    <section className="shikishi-view" aria-labelledby="shikishi-heading">
      <div className="studio-layout">
        <div className="shikishi-stage studio-stage">
          <div
            className="shikishi-board"
            style={style}
            onPointerDown={startTilt}
            onPointerMove={moveTilt}
            onPointerUp={endTilt}
            onPointerCancel={endTilt}
            onLostPointerCapture={endTilt}
          >
            <div className="shikishi-window">
              <img src={art} alt={art === ART ? '深蓝水中泛着青紫色光泽的锦鲤' : '自选色纸插画'} draggable={false}
                style={{ objectPosition: `${crop.x}% ${crop.y}%`, transformOrigin: `${crop.x}% ${crop.y}%`, transform: `scale(${crop.zoom})` }} />
              <canvas ref={canvasRef} width={CANVAS_SIZE} height={CANVAS_SIZE} aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="studio-panel">
          <header className="shikishi-intro">
            <h1 id="shikishi-heading">赛博色纸</h1>
            <p>拖动色纸改变角度，看镭射金边变色、亮片沿夹层流动。</p>
          </header>
          <div className="shikishi-controls">
            <label>上传插画<input type="file" accept="image/*" onChange={event => {
              const selected = event.currentTarget.files?.[0];
              if (selected) setFile(selected);
              event.currentTarget.value = '';
            }} /></label>
            {error && <p role="alert">{error}</p>}
            {art !== ART && <>
              <label>裁剪缩放 · {Math.round(crop.zoom * 100)}%
                <input type="range" min="1" max="3" step="0.05" value={crop.zoom}
                  onChange={event => setCrop({ ...crop, zoom: Number(event.target.value) })} /></label>
              <label>水平位置<input type="range" min="0" max="100" value={crop.x}
                onChange={event => setCrop({ ...crop, x: Number(event.target.value) })} /></label>
              <label>垂直位置<input type="range" min="0" max="100" value={crop.y}
                onChange={event => setCrop({ ...crop, y: Number(event.target.value) })} /></label>
              <button type="button" onClick={() => setFile(null)}>恢复示例插画</button>
            </>}
            <button type="button" onClick={() => wake.current(true)}>晃动色纸</button>
          </div>
        </div>
      </div>
    </section>
  );
}
