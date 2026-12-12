import { downloadBlob } from './download';
import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import { Mesh, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import type { CardObject } from '../components/CardGif';

export async function exportCardGif(source: CardObject, progress: (percent: number) => void) {
  const geometry = source.geometry.clone();
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new Vector3());
  const span = Math.max(size.x, size.y);
  const width = Math.ceil(640 * size.x / span);
  const height = Math.ceil(640 * size.y / span);
  const camera = new PerspectiveCamera(18, width / height, 0.01, span * 10);
  const scene = new Scene();
  const material = source.material.clone();
  const card = new Mesh(geometry, material);
  scene.add(card);
  // Fixed camera with clearance for the closest edge throughout the turn.
  const radius = Math.hypot(size.x, size.z) / 2;
  const slope = Math.tan(camera.fov * Math.PI / 360) * .95;
  camera.position.z = Math.max(
    radius + size.y / (2 * slope),
    radius * Math.hypot(1, 1 / (camera.aspect * slope)),
  );
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  try {
    renderer.setSize(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const gif = GIFEncoder();
    const delay = 20;
    const frames = 4000 / delay;
    // Keep lighting tied to the angle, with no time-based pulse at the loop seam.
    material.uniforms.uTime.value = 0;
    for (let i = 0; i < frames; i++) {
      // Half a step avoids a blank frame when the card is exactly edge-on.
      card.rotation.y = (i + .5) * (2 * Math.PI / frames);
      renderer.render(scene, camera);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(renderer.domElement, 0, 0);
      const { data } = ctx.getImageData(0, 0, width, height);
      // Reserve index zero for GIF transparency, including on dark card faces.
      const palette = quantize(data, 255);
      const pixels = applyPalette(data, palette);
      for (let p = 0; p < pixels.length; p++) {
        pixels[p] = data[p * 4 + 3] < 128 ? 0 : pixels[p] + 1;
      }
      palette.unshift([0, 0, 0]);
      gif.writeFrame(pixels, width, height, { palette, delay, repeat: 0, transparent: true });
      progress(Math.floor((i + 1) * 100 / frames));
      await new Promise<void>(resolve => setTimeout(resolve, 0));
    }
    gif.finish();
    downloadBlob(new Blob([gif.bytes()], { type: 'image/gif' }), 'card-spin.gif');
  } finally {
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
