export default function SceneLoader({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={`scene-loader${active ? ' scene-loader--visible' : ''}`}
      role="status"
      aria-hidden={!active}
    >
      <span className="scene-loader__spinner" aria-hidden="true" />
      {label}
    </span>
  );
}
