import { useProgress } from '@react-three/drei';

/**
 * Lightweight HTML overlay shown while the textures + R3F scene boot up.
 * Uses drei's useProgress so it knows when all useTexture/useGLTF assets
 * resolve. Fades out smoothly via CSS once active=false.
 */
export default function SceneLoader() {
  const { active, progress } = useProgress();
  return (
    <div
      className={`scene-loader${active ? ' scene-loader--visible' : ''}`}
      aria-hidden={!active}
    >
      <div className="scene-loader__inner">
        <div className="scene-loader__spinner" />
        <div className="scene-loader__label">
          Loading card{progress > 0 ? ` ${Math.round(progress)}%` : ''}
        </div>
      </div>
    </div>
  );
}
