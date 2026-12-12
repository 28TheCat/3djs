import { ContactShadows } from '@react-three/drei';
import { Vector2 } from 'three';
import type { CardSize } from '../data/cardSize';

const profile = [
  [0, -1], [0.96, -1], [1, -0.86], [1, -0.64], [0.97, -0.56],
  [0.97, -0.43], [0.99, -0.39], [0.99, -0.18], [0.95, 0], [0, 0],
].map(([r, y]) => new Vector2(r, y));

export function standDimensions({ width, height }: CardSize) {
  const radius = Math.max(width * 0.64, height * 0.34);
  const thickness = Math.min(0.14, radius * 0.21);
  const gap = Math.max(0.1, height * 0.11);
  return { radius, thickness, gap, drop: gap + thickness };
}

export default function CardStand({ size, exterior }: { size: CardSize; exterior: boolean }) {
  const { radius, thickness, gap } = standDimensions(size);
  const accent = exterior ? '#e3ae63' : '#ac9afa';
  return (
    <group position={[0, -size.height / 2 - gap, 0]}>
      <group scale={[radius, thickness, radius * 0.68]}>
        <mesh receiveShadow>
          <latheGeometry args={[profile, 96]} />
          <meshStandardMaterial color={exterior ? '#66534a' : '#404153'} roughness={0.46} metalness={0.32} />
        </mesh>
        <mesh position={[0, -0.49, 0]}>
          <cylinderGeometry args={[0.975, 0.975, 0.12, 96, 1, true]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[0.875, 0.89, 96]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      </group>
      <ContactShadows position={[0, 0.002, 0]} width={radius * 1.65} height={radius}
        opacity={0.8} blur={2.5} far={size.height + gap} resolution={256} />
    </group>
  );
}
