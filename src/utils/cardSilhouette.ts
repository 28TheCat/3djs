import { contours } from 'd3-contour';
import { BufferAttribute, ExtrudeGeometry, Path, Shape, ShapeUtils, Vector2 } from 'three';

// Keep bends in the banner and orb while removing subpixel deviations on straight edges.
function simplify(points: Vector2[], start: number, end: number, result: Vector2[]) {
  const a = points[start], b = points[end];
  const delta = b.clone().sub(a);
  const lengthSq = delta.lengthSq();
  let furthest = -1, maxError = 0.4 ** 2;
  const offset = new Vector2();
  for (let i = start + 1; i < end; i++) {
    offset.subVectors(points[i], a);
    const t = lengthSq ? Math.max(0, Math.min(1, offset.dot(delta) / lengthSq)) : 0;
    const error = offset.addScaledVector(delta, -t).lengthSq();
    if (error > maxError) {
      maxError = error;
      furthest = i;
    }
  }
  if (furthest === -1) result.push(a);
  else {
    simplify(points, start, furthest, result);
    simplify(points, furthest, end, result);
  }
}

export function traceCard(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  const alpha = new Array<number>(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  const polygons = contours().size([width, height]).contour(alpha, 127.5).coordinates;

  function ring(coords: number[][]) {
    const points = coords.map(([x, y]) => new Vector2(x, y));
    const reduced: Vector2[] = [];
    simplify(points, 0, points.length - 1, reduced);
    if (reduced.length < 3 || Math.abs(ShapeUtils.area(reduced)) < 3) return [];
    return reduced.map(p => p.set(p.x / width - 0.5, 0.5 - p.y / height));
  }

  const shapes: Shape[] = [];
  for (const [outer, ...holes] of polygons) {
    const points = ring(outer);
    if (!points.length) continue;
    const shape = new Shape(points);
    for (const hole of holes) {
      const inner = ring(hole);
      if (inner.length) shape.holes.push(new Path(inner));
    }
    shapes.push(shape);
  }
  // Measure the body through its centre, away from the projecting orb and ribbon.
  const midX = Math.floor(width / 2), midY = Math.floor(height / 2);
  let left = 0, right = width, top = 0, bottom = height;
  while (left < midX && alpha[midY * width + left] < 128) left++;
  while (right > midX + 1 && alpha[midY * width + right - 1] < 128) right--;
  while (top < midY && alpha[top * width + midX] < 128) top++;
  while (bottom > midY + 1 && alpha[(bottom - 1) * width + midX] < 128) bottom--;
  return { shapes, left: left / width, top: top / height, w: (right - left) / width, h: (bottom - top) / height };
}

export type CardOutline = ReturnType<typeof traceCard>;

export function extrudeCard(outline: CardOutline, width: number, height: number, depth: number) {
  const geometry = new ExtrudeGeometry(outline.shapes, { depth, bevelEnabled: false, steps: 1 });
  const { position, normal, uv } = geometry.attributes;
  const faces = new Float32Array(position.count);
  for (let i = 0; i < position.count; i++) {
    const z = normal.getZ(i);
    faces[i] = z > 0.5 ? 0 : z < -0.5 ? 1 : 2;
    // Keep both caps aligned in model space. Only the back's texture reads in reverse.
    const x = position.getX(i) + 0.5, y = 0.5 - position.getY(i);
    if (faces[i] === 1) uv.setXY(i, 1 - (x - outline.left) / outline.w, 1 - (y - outline.top) / outline.h);
    else uv.setXY(i, x, 1 - y);
  }
  geometry.setAttribute('aFaceId', new BufferAttribute(faces, 1));
  geometry.scale(width, height, 1);
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}
