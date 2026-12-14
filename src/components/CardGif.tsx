import { Button } from '@/components/ui/button';
import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { BufferGeometry, Mesh, ShaderMaterial } from 'three';
import { Download } from 'lucide-react';
import { useLocale } from '../i18n';

export type CardObject = Mesh<BufferGeometry, ShaderMaterial>;
export const GifMesh = createContext<RefObject<CardObject | null> | null>(null);
const GifAction = createContext<{ download: () => void; progress: number | null; failed: boolean } | null>(null);

export function GifProvider({ children }: { children: ReactNode }) {
  const mesh = useRef<CardObject>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  async function download() {
    setFailed(false);
    setProgress(0);
    try {
      const { exportCardGif } = await import('../utils/exportCardGif');
      // The designer mounts the WebGL preview on demand.
      const deadline = performance.now() + 15000;
      while (!mesh.current) {
        if (performance.now() > deadline) throw new Error('Card preview timed out');
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      await exportCardGif(mesh.current, setProgress);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setProgress(null);
    }
  }
  return <GifMesh.Provider value={mesh}>
    <GifAction.Provider value={{ download, progress, failed }}>{children}</GifAction.Provider>
  </GifMesh.Provider>;
}

export function GifButton({ className = 'controls__btn', variant = 'ghost', disabled = false, onPrepare }: {
  className?: string;
  variant?: 'default' | 'ghost';
  disabled?: boolean;
  onPrepare?: () => void;
}) {
  const { t } = useLocale();
  const action = useContext(GifAction);
  if (!action) return null;
  return <Button variant={variant} type="button" className={className} onClick={() => {
    onPrepare?.();
    action.download();
  }}
    disabled={disabled || action.progress !== null} title={t('透明背景，4 秒旋转一圈')}>
    <Download />
    {action.progress !== null ? `GIF ${action.progress}%`
      : action.failed ? t('重试导出 GIF') : t('导出 3D GIF')}
  </Button>;
}
