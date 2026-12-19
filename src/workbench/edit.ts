import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import type { Coating } from '../shaders/surfaceFinish';
import type { Project } from './project';

export type Print = { coating: Coating; project: Project; front: string; back: string };
export type EditRequest = {
  materials?: boolean;
  reverse?: boolean;
  front?: string;
  back?: string;
  aspect?: number;
  apply: (result: Print) => void;
};
export const EditContext = createContext<(request: EditRequest) => void>(() => {});
export const useEdit = () => useContext(EditContext);
export const WorkbenchSessionContext = createContext<{
  request?: EditRequest;
  close: () => void;
}>({ close: () => {} });
export const useWorkbenchSession = () => useContext(WorkbenchSessionContext);

export type MaterialAction = { open: () => void };
export const MaterialContext = createContext<(action?: MaterialAction) => void>(() => {});

// Activity disconnects layout effects while a product or preview is hidden.
export function useMaterialShortcut(open: () => void, enabled = true) {
  const register = useContext(MaterialContext);
  const latest = useRef(open);
  useLayoutEffect(() => { latest.current = open; });
  useLayoutEffect(() => {
    if (!enabled) return;
    register({ open: () => latest.current() });
    return () => register(undefined);
  }, [enabled, register]);
}
