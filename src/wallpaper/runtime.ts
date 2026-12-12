import * as THREE from 'three';
import { buildCardGeometry } from '../utils/roundedCardGeometry';
import { cardVertexShader } from '../shaders/cardVertex';
import { cardFragmentShader } from '../shaders/cardFragment';
import type { WallpaperConfig } from './config';
import { CARD_DEPTH, getCoverUvScale } from '../data/cardSize';

async function start() {
  const data = document.getElementById('card-config');
  const fallback = document.querySelector<HTMLImageElement>('#card-fallback');
  if (!data?.textContent || !fallback) return;

  const config: WallpaperConfig = JSON.parse(data.textContent);
  fallback.src = config.flipped ? config.back : config.front;
  const loader = new THREE.TextureLoader();
  const [front, back, mask] = await Promise.all([
    loader.loadAsync(config.front),
    loader.loadAsync(config.back),
    loader.loadAsync(config.mask),
  ]);
  front.colorSpace = back.colorSpace = THREE.SRGBColorSpace;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.z = 3.6;
  const settings = config.uniforms;
  const { width: cardWidth, height: cardHeight } = config.cardSize;
  const backImage = back.image;
  const uniforms = {
    uFrontTex: { value: front },
    uBackTex: { value: back },
    uBackUvScale: { value: new THREE.Vector2(...getCoverUvScale(cardWidth / cardHeight, backImage.width / backImage.height)) },
    uCustomFaces: { value: new THREE.Vector2(Number(config.customFront), Number(config.customBack)) },
    uFoilMask: { value: mask },
    uTime: { value: 0 },
    uMode: { value: settings.mode },
    uHoloStrength: { value: settings.holoStrength * config.foilScale },
    uShimmerSpeed: { value: settings.shimmerSpeed * config.speedScale },
    uRainbowScale: { value: settings.rainbowScale },
    uGlintStrength: { value: settings.glintStrength * config.foilScale },
    uSparkleStrength: { value: config.sparkles ? 0.85 * config.foilScale : 0 },
    uEdgeColor: { value: new THREE.Color('#0d1736') },
  };
  const geometry = buildCardGeometry({
    width: cardWidth,
    height: cardHeight,
    depth: CARD_DEPTH,
    cornerRadius: Math.min(cardWidth, cardHeight) * config.cornerRadius,
    cornerSegments: 12,
  });
  const card = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    vertexShader: cardVertexShader,
    fragmentShader: cardFragmentShader,
    uniforms,
  }));
  scene.add(card);
  document.body.append(renderer.domElement);
  fallback.hidden = true;

  function resize() {
    const { innerWidth, innerHeight } = window;
    camera.aspect = innerWidth / Math.max(innerHeight, 1);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    camera.position.z = Math.max(3.6, (cardWidth / 2 + 0.18) / (camera.aspect * Math.tan(halfFov)));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  window.addEventListener('resize', resize);

  let tiltX = 0;
  let tiltY = 0;
  let hovering = false;
  let flipped = config.flipped;
  let angle = flipped ? Math.PI : 0;
  let yaw = 0;
  const canvas = renderer.domElement;
  canvas.addEventListener('pointermove', (event) => {
    const bounds = canvas.getBoundingClientRect();
    const visibleHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const x = ((event.clientX - bounds.left) / bounds.width * 2 - 1)
      * visibleHeight * camera.aspect / cardWidth;
    const y = ((event.clientY - bounds.top) / bounds.height * 2 - 1)
      * visibleHeight / cardHeight;
    // Use the card's resting footprint so its tilt does not move the hover boundary.
    hovering = Math.abs(x) <= 1 && Math.abs(y) <= 1;
    if (!hovering) return;
    tiltX = y * 0.4;
    tiltY = x * 0.55;
  });
  canvas.addEventListener('pointerleave', () => { hovering = false; });
  window.addEventListener('blur', () => { hovering = false; });
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  canvas.addEventListener('click', (event) => {
    pointer.set(event.clientX / window.innerWidth * 2 - 1, 1 - event.clientY / window.innerHeight * 2);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(card).length) flipped = !flipped;
  });

  let previous = 0;
  renderer.setAnimationLoop((now) => {
    if (document.hidden || now - previous < 32) return;
    const dt = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    uniforms.uTime.value += dt;
    const time = uniforms.uTime.value;
    const ease = 1 - Math.exp(-8 * dt);
    angle = THREE.MathUtils.lerp(angle, flipped ? Math.PI : 0, ease);
    const idle = config.idleMotion && !hovering;
    const targetPitch = hovering ? tiltX : idle ? Math.sin(time * 0.5) * 0.035 : 0;
    const targetYaw = hovering ? tiltY : idle ? Math.sin(time * 0.4) * 0.05 : 0;
    card.rotation.x = THREE.MathUtils.lerp(card.rotation.x, targetPitch, ease);
    yaw = THREE.MathUtils.lerp(yaw, targetYaw, ease);
    card.rotation.y = yaw + angle;
    const targetHeight = idle ? Math.sin(time * 0.9) * 0.035 : 0;
    card.position.y = THREE.MathUtils.lerp(card.position.y, targetHeight, ease);
    renderer.render(scene, camera);
  });
}

void start().catch((error) => console.error('无法启动壁纸', error));
