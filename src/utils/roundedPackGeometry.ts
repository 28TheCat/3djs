import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Opaque bounds of T_BoosterPack.png in texture-UV space (flipY applied),
 * measured from the actual asset (512x768, opaque region x:37..466, y:4..759).
 * The pack mesh samples only this slice so the transparent PNG padding is never
 * shown, and the mesh is sized to the same aspect ratio.
 */
export const PACK_TEX_U0 = 0.0723;
export const PACK_TEX_U1 = 0.9121;
export const PACK_TEX_V0 = 0.0104; // bottom of the art
export const PACK_TEX_V1 = 0.9948; // top of the art
const OPAQUE_ASPECT = 430 / 756; // opaque width / height in pixels

/**
 * Booster pack dimensions, shared between the geometry builder and the
 * <BoosterPack3D> component so the two stay in lockstep.
 */
export const PACK_H = 1.74;
export const PACK_W = PACK_H * OPAQUE_ASPECT; // ~0.99, matches the art's aspect
export const PACK_DEPTH = 0.07;
/**
 * Corner radius is 0: the visible silhouette (rounded corners, wavy crimp) comes
 * from the PNG alpha via the shader, so the mesh stays a full rectangle that
 * fully covers the opaque art.
 */
export const PACK_CORNER = 0.0;
/** Fraction of the pack height taken up by the tearable top crimp strip. */
export const PACK_STRIP_FRACTION = 0.12;

export const PACK_STRIP_H = PACK_H * PACK_STRIP_FRACTION;
export const PACK_BODY_H = PACK_H - PACK_STRIP_H;
/** Y of each piece's centre, in pack space (whole pack centred on origin). */
export const PACK_BODY_CENTER_Y = -PACK_STRIP_H / 2;
export const PACK_STRIP_CENTER_Y = PACK_BODY_H / 2;

type CornerRadii = { tl: number; tr: number; br: number; bl: number };

type UvRect = { u0: number; v0: number; u1: number; v1: number };

type SlabOptions = {
  width: number;
  height: number;
  depth: number;
  radii: CornerRadii;
  segments?: number;
  /** Slice of the full pack texture this slab samples. */
  uvRect: UvRect;
  /**
   * Pack-space Y of this slab's centre. The geometry is pre-translated here so
   * each vertex's local position already equals its pack-space position. That
   * keeps the bow displacement (which uses local x/y) continuous across the
   * body/strip seam while still letting the strip mesh sit in a group we can
   * animate away on rip.
   */
  centerY?: number;
};

/**
 * Builds one rounded slab (front cap + back cap + edge ribbon) centred on its
 * own origin, with per-corner radii and a custom UV rect so each slab samples
 * the correct slice of the shared pack sprite. Front=faceId 0, back=1, edge=2.
 */
function buildSlabGeometry(opts: SlabOptions): THREE.BufferGeometry {
  const { width: w, height: h, depth: d, radii, uvRect } = opts;
  const segs = opts.segments ?? 8;

  const shape = makeRoundedRectShape(w, h, radii);

  const frontIndexed = new THREE.ShapeGeometry(shape, segs);
  const front = frontIndexed.toNonIndexed();
  frontIndexed.dispose();
  remapUVs(front, w, h, uvRect);
  front.translate(0, 0, d / 2);
  setFaceId(front, 0);

  const backIndexed = new THREE.ShapeGeometry(shape, segs);
  const back = backIndexed.toNonIndexed();
  backIndexed.dispose();
  remapUVs(back, w, h, uvRect);
  back.rotateY(Math.PI);
  back.translate(0, 0, -d / 2);
  setFaceId(back, 1);

  const edge = buildEdgeGeometry(shape, d, segs);
  setFaceId(edge, 2);

  const merged = mergeGeometries([front, back, edge], false);
  if (!merged) {
    throw new Error('roundedPackGeometry: failed to merge slab sub-geometries');
  }
  front.dispose();
  back.dispose();
  edge.dispose();

  if (opts.centerY) merged.translate(0, opts.centerY, 0);

  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/** Main pack body: rounded bottom corners, square top (meets the strip). */
export function buildPackBodyGeometry(): THREE.BufferGeometry {
  return buildSlabGeometry({
    width: PACK_W,
    height: PACK_BODY_H,
    depth: PACK_DEPTH,
    radii: { tl: 0, tr: 0, br: PACK_CORNER, bl: PACK_CORNER },
    uvRect: { u0: 0, v0: 0, u1: 1, v1: 1 - PACK_STRIP_FRACTION },
    centerY: PACK_BODY_CENTER_Y,
  });
}

/** Top crimp strip: rounded top corners, square bottom (meets the body). */
export function buildPackTopStripGeometry(): THREE.BufferGeometry {
  return buildSlabGeometry({
    width: PACK_W,
    height: PACK_STRIP_H,
    depth: PACK_DEPTH * 0.92,
    radii: { tl: PACK_CORNER, tr: PACK_CORNER, br: 0, bl: 0 },
    uvRect: { u0: 0, v0: 1 - PACK_STRIP_FRACTION, u1: 1, v1: 1 },
    centerY: PACK_STRIP_CENTER_Y,
  });
}

function makeRoundedRectShape(
  w: number,
  h: number,
  radii: CornerRadii,
): THREE.Shape {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const lim = Math.min(w, h) / 2 - 1e-4;
  const tl = Math.min(radii.tl, lim);
  const tr = Math.min(radii.tr, lim);
  const br = Math.min(radii.br, lim);
  const bl = Math.min(radii.bl, lim);

  const s = new THREE.Shape();
  s.moveTo(x0 + bl, y0);
  s.lineTo(x1 - br, y0);
  if (br > 0) s.quadraticCurveTo(x1, y0, x1, y0 + br);
  s.lineTo(x1, y1 - tr);
  if (tr > 0) s.quadraticCurveTo(x1, y1, x1 - tr, y1);
  s.lineTo(x0 + tl, y1);
  if (tl > 0) s.quadraticCurveTo(x0, y1, x0, y1 - tl);
  s.lineTo(x0, y0 + bl);
  if (bl > 0) s.quadraticCurveTo(x0, y0, x0 + bl, y0);
  return s;
}

function remapUVs(
  geo: THREE.BufferGeometry,
  w: number,
  h: number,
  rect: UvRect,
) {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  let uv = geo.getAttribute('uv') as THREE.BufferAttribute | undefined;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute('uv', uv);
  }
  for (let i = 0; i < pos.count; i++) {
    const lu = (pos.getX(i) + w / 2) / w;
    const lv = (pos.getY(i) + h / 2) / h;
    uv.setXY(
      i,
      rect.u0 + lu * (rect.u1 - rect.u0),
      rect.v0 + lv * (rect.v1 - rect.v0),
    );
  }
  uv.needsUpdate = true;
}

function setFaceId(geo: THREE.BufferGeometry, id: number) {
  const count = geo.getAttribute('position').count;
  const arr = new Float32Array(count);
  arr.fill(id);
  geo.setAttribute('aFaceId', new THREE.BufferAttribute(arr, 1));
}

function buildEdgeGeometry(
  shape: THREE.Shape,
  depth: number,
  segments: number,
): THREE.BufferGeometry {
  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: segments,
    steps: 1,
  });
  const wallGroup = extrude.groups.find((g) => g.materialIndex === 1);
  if (!wallGroup) {
    extrude.dispose();
    throw new Error('roundedPackGeometry: no walls group found');
  }
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv'] as const) {
    const src = extrude.getAttribute(name) as THREE.BufferAttribute | undefined;
    if (!src) continue;
    const item = src.itemSize;
    const slice = (src.array as Float32Array).slice(
      wallGroup.start * item,
      (wallGroup.start + wallGroup.count) * item,
    );
    out.setAttribute(name, new THREE.BufferAttribute(slice, item));
  }
  out.translate(0, 0, -depth / 2);
  extrude.dispose();
  return out;
}
