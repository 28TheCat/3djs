export const cardVertexShader = /* glsl */ `
attribute float aFaceId;

varying vec2 vUv;
varying float vFaceId;
varying vec3 vViewDir;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  vFaceId = aFaceId;

  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vViewDir = cameraPosition - worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;
