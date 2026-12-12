/** Preview only. Never resize source artwork, card textures or export buffers. */
export function previewDpr(mobile: boolean, density: number, width: number, height: number) {
  const native = Math.max(1, density);
  if (!mobile) return Math.min(2, native);
  // Leave room for multisampling on large touch screens.
  const budget = Math.sqrt(1_000_000 / Math.max(1, width * height));
  return Math.max(1, Math.min(1.75, native, Math.floor(budget * 4) / 4));
}

export function frameScaler(ceiling: number, apply: (dpr: number) => void) {
  let dpr = ceiling;
  let seconds = 0;
  let frames = 0;
  let fastWindows = 0;
  return (delta: number) => {
    // Ignore pauses between interactions and background-tab throttling.
    if (delta <= 0 || delta > 0.25) {
      frames = seconds = fastWindows = 0;
      return;
    }
    seconds += delta;
    frames++;
    if (seconds < 0.8) return;
    const fps = frames / seconds;
    frames = seconds = 0;
    fastWindows = fps >= 54 ? fastWindows + 1 : 0;
    const next = fps < 36 ? Math.max(1, dpr - 0.25)
      : fastWindows >= 3 ? Math.min(ceiling, dpr + 0.25) : dpr;
    if (next !== dpr) {
      dpr = next;
      fastWindows = 0;
      apply(dpr);
    }
  };
}

const mobileQuery = '(max-width: 720px), (pointer: coarse)';

export function initialPreviewDpr() {
  return previewDpr(matchMedia(mobileQuery).matches, devicePixelRatio, innerWidth, innerHeight);
}

export function watchPreview(canvas: HTMLCanvasElement, apply: (dpr: number, mobile: boolean) => void) {
  const media = matchMedia(mobileQuery);
  let sample: ((delta: number) => void) | undefined;
  let previous = '';
  function update() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const mobile = media.matches;
    const ceiling = previewDpr(mobile, devicePixelRatio, width, height);
    const key = [mobile, ceiling, width, height].join('/');
    if (previous === key) return;
    previous = key;
    const resize = (dpr: number) => apply(dpr, mobile);
    resize(ceiling);
    sample = mobile && ceiling > 1 ? frameScaler(ceiling, resize) : undefined;
  }
  const observer = new ResizeObserver(update);
  observer.observe(canvas);
  media.addEventListener('change', update);
  window.addEventListener('resize', update);
  update();
  return {
    frame(delta: number) { sample?.(delta); },
    dispose() {
      observer.disconnect();
      media.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    },
  };
}
