import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useContext, useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { PreviewSession } from '../previewSession';
import { initialPreviewDpr, watchPreview } from '../utils/previewResolution';

function FrameMonitor({ setDpr }: { setDpr: (value: number) => void }) {
  const canvas = useThree(state => state.gl.domElement);
  const monitor = useRef<ReturnType<typeof watchPreview> | null>(null);
  useLayoutEffect(() => {
    const watcher = watchPreview(canvas, setDpr);
    monitor.current = watcher;
    return () => {
      watcher.dispose();
      monitor.current = null;
    };
  }, [canvas, setDpr]);
  useFrame((_, delta) => monitor.current?.frame(delta));
  return null;
}

export default function PreviewCanvas({ children, ...props }: Omit<ComponentProps<typeof Canvas>, 'dpr'>) {
  const visit = useContext(PreviewSession);
  const [dpr, setDpr] = useState(initialPreviewDpr);
  if (visit === null) return null;
  return (
    <Canvas key={visit} {...props} dpr={dpr}>
      <FrameMonitor setDpr={setDpr} />
      {children}
    </Canvas>
  );
}
