export const packVertexShader = /* glsl */ `
attribute float aFaceId;

uniform float uBow;   // forward bow amount (puffy foil wrapper)
uniform float uW;     // pack width
uniform float uH;     // pack height
uniform vec4  uCrop;  // opaque texture slice: (u0, v0, u1, v1)

varying vec2 vUv;        // cropped texture UV (silhouette + colour)
varying vec2 vPack;      // normalised pack-space coords 0..1 (x, y)
varying float vFaceId;
varying vec3 vViewDir;
varying vec3 vWorldNormal;

void main() {
  vFaceId = aFaceId;

  vec3 p = position;       // local == pack-space (geometry is pre-offset)
  vec3 n = normal;

  // Normalised pack-space position (continuous across the body/strip seam).
  vec2 packN = vec2((p.x + uW * 0.5) / uW, (p.y + uH * 0.5) / uH);
  vPack = packN;

  // UV is derived from pack-space position so the extruded edge samples the
  // same texture slice as the caps -- the whole mesh conforms to the PNG alpha.
  vUv = vec2(
    uCrop.x + packN.x * (uCrop.z - uCrop.x),
    uCrop.y + packN.y * (uCrop.w - uCrop.y)
  );

  // Bow only the flat caps so the wrapper looks slightly inflated.
  if (aFaceId < 1.5) {
    float a = uW * 0.5;
    float b = uH * 0.5;
    float nx = p.x / a;
    float ny = p.y / b;
    float falloff = max(0.0, 1.0 - nx * nx - ny * ny);
    float zsign = (aFaceId < 0.5) ? 1.0 : -1.0; // front +z, back -z
    p.z += falloff * uBow * zsign;

    // Analytic normal of the bowed surface.
    float dzdx = (-2.0 * nx / a) * uBow * zsign;
    float dzdy = (-2.0 * ny / b) * uBow * zsign;
    n = normalize(vec3(-dzdx, -dzdy, zsign));
  }

  vec4 worldPos = modelMatrix * vec4(p, 1.0);
  vViewDir = cameraPosition - worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * n);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;
