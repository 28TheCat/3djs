import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type CardGeometryOptions = {
  width?: number;
  height?: number;
  depth?: number;
  cornerRadius?: number;
  cornerSegments?: number;
};

/**
 * Builds a centred rounded-rectangle card with thickness, split into three
 * material groups so front/back/edge can be textured/shaded independently:
 *   group 0 -> front cap (UVs 0..1, faceId 0)
 *   group 1 -> back cap  (UVs 0..1, faceId 1) - mirrored on its own axis so
 *              the back image reads non-reversed when the card is flipped.
 *   group 2 -> edge ribbon (faceId 2)
 *
 * Each vertex also carries an `aFaceId` attribute so a single ShaderMaterial
 * can branch by face id without needing material groups (used in M4+).
 */
export function buildCardGeometry(
  opts: CardGeometryOptions = {},
): THREE.BufferGeometry {
  const w = opts.width ?? 1.0;
  const h = opts.height ?? 1.5;
  const d = opts.depth ?? 0.03;
  const r = Math.min(opts.cornerRadius ?? 0.06, Math.min(w, h) / 2 - 1e-4);
  const segs = opts.cornerSegments ?? 10;

  const shape = makeRoundedShape(w, h, r);

  // ShapeGeometry is indexed and ExtrudeGeometry is not; mergeGeometries
  // requires either all-or-none, so we strip indices from the caps.
  const frontIndexed = new THREE.ShapeGeometry(shape, segs);
  const front = frontIndexed.toNonIndexed();
  frontIndexed.dispose();
  remapToUnitUVs(front, w, h);
  front.translate(0, 0, d / 2);
  setFaceIdAttribute(front, 0);

  const backIndexed = new THREE.ShapeGeometry(shape, segs);
  const back = backIndexed.toNonIndexed();
  backIndexed.dispose();
  remapToUnitUVs(back, w, h);
  back.rotateY(Math.PI);
  back.translate(0, 0, -d / 2);
  setFaceIdAttribute(back, 1);

  const edge = buildEdgeGeometry(shape, d, segs);
  setFaceIdAttribute(edge, 2);

  const merged = mergeGeometries([front, back, edge], true);
  if (!merged) {
    throw new Error('roundedCardGeometry: failed to merge sub-geometries');
  }

  front.dispose();
  back.dispose();
  edge.dispose();

  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

function makeRoundedShape(w: number, h: number, r: number): THREE.Shape {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;

  const shape = new THREE.Shape();
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x1 - r, y0);
  shape.quadraticCurveTo(x1, y0, x1, y0 + r);
  shape.lineTo(x1, y1 - r);
  shape.quadraticCurveTo(x1, y1, x1 - r, y1);
  shape.lineTo(x0 + r, y1);
  shape.quadraticCurveTo(x0, y1, x0, y1 - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);
  return shape;
}

function remapToUnitUVs(geo: THREE.BufferGeometry, w: number, h: number) {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  let uv = geo.getAttribute('uv') as THREE.BufferAttribute | undefined;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute('uv', uv);
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + w / 2) / w, (y + h / 2) / h);
  }
  uv.needsUpdate = true;
}

function setFaceIdAttribute(geo: THREE.BufferGeometry, id: number) {
  const count = geo.getAttribute('position').count;
  const arr = new Float32Array(count);
  arr.fill(id);
  geo.setAttribute('aFaceId', new THREE.BufferAttribute(arr, 1));
}

/**
 * ExtrudeGeometry includes both caps and walls. For the edge group we only
 * want the walls; we slice them out using ExtrudeGeometry's existing groups
 * (group materialIndex 1 == walls).
 */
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
    throw new Error('buildEdgeGeometry: no walls group found');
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
