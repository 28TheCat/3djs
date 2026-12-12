import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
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
  const [dpr, setDpr] = useState(initialPreviewDpr);
  return (
    <Canvas {...props} dpr={dpr}>
      <FrameMonitor setDpr={setDpr} />
      {children}
    </Canvas>
  );
}
