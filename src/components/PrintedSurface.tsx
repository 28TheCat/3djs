import { useLayoutEffect, useMemo, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as T from 'three';
import { foilVertex } from '../shaders/badgeFoil';
import { surfaceFinishOptics, printOptics, type Coating } from '../shaders/surfaceFinish';
import { useLighting } from './Lighting';

const fragment = /* glsl */ `
  ${surfaceFinishOptics}
  ${printOptics}
  varying vec2 filmUv;
  varying vec3 eyeNormal;
  varying vec3 eyePosition;
  uniform sampler2D artwork;
  uniform vec4 crop;
  uniform bool reverse;
  uniform bool isBoard;
  uniform vec3 keyDirection;
  uniform vec3 keyColor;
  uniform vec3 boardNormal;
  void main(){
    vec2 uv = filmUv * crop.xy + crop.zw;
    vec3 normal = isBoard ? boardNormal : normalize(eyeNormal);
    vec3 view = isBoard ? vec3(0.,0.,1.) : normalize(-eyePosition);
    vec3 light = normalize(keyDirection);
    vec3 base = texture2D(artwork,uv).rgb;
    vec3 lit = base * (.59 + .51 * max(0.,dot(normal,light))) * mix(vec3(1.),keyColor,.24);
    gl_FragColor = vec4(applyCoating(lit,normal,view,light,uv,reverse),1.);
    #include <colorspace_fragment>
  }
`;

export type BoardPose = { x: number; y: number; invalidate: () => void };
type Props = {
  coating: Coating;
  texture: T.Texture;
  reverse?: boolean;
  pose?: RefObject<BoardPose>;
};

// A badge supplies curved mesh normals. On the CSS-transformed board we use the same
// spring angles that place the DOM element so its geometry is not tilted twice.
export function PrintedSurface({ coating, texture, reverse = false, pose }: Props) {
  const { rig } = useLighting();
  const mask = useTexture(coating.mask);
  const invalidate = useThree((s) => s.invalidate);
  const uniforms = useMemo(
    () => ({
      uCoating: { value: new T.Vector4(...coating.values) },
      uFoilMask: { value: mask },
      artwork: { value: texture },
      crop: { value: new T.Vector4() },
      reverse: { value: reverse },
      isBoard: { value: !!pose },
      boardNormal: { value: new T.Vector3(0, 0, 1) },
      keyDirection: { value: new T.Vector3(...rig.direction) },
      keyColor: { value: new T.Color(rig.key) },
    }),
    [coating, mask, texture, reverse, pose, rig],
  );
  useLayoutEffect(() => {
    invalidate();
    if (!pose) return;
    pose.current.invalidate = invalidate;
    return () => {
      pose.current.invalidate = () => {};
    };
  }, [invalidate, pose, uniforms]);
  useFrame(() => {
    const { repeat, offset } = texture;
    uniforms.crop.value.set(repeat.x, repeat.y, offset.x, offset.y);
    if (pose) {
      const x = T.MathUtils.degToRad(pose.current.x),
        y = T.MathUtils.degToRad(pose.current.y);
      uniforms.boardNormal.value.set(Math.sin(y), Math.sin(x) * Math.cos(y), Math.cos(x) * Math.cos(y));
    }
  });
  return <shaderMaterial vertexShader={foilVertex} fragmentShader={fragment} uniforms={uniforms} />;
}

export function PrintedBoard({ src, ...props }: Omit<Props, 'texture'> & { src: string }) {
  const texture = useTexture(src);
  const viewport = useThree((s) => s.viewport);
  useLayoutEffect(() => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);
  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry />
      <PrintedSurface {...props} texture={texture} />
    </mesh>
  );
}
