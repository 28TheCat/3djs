import { useEffect, useRef, useState } from 'react';
import type { AppMode } from '../components/ModeSwitcher';
import type { EditRequest } from './edit';
import { artwork, resize, createProject, draft, type Project } from './project';
import { scenes, W } from '../designer/design';
import { loadImage } from '../utils/imageIO';

interface DocumentState {
  current: Project;
  past: Project[];
  future: Project[];
}
export function fromPreview(mode: AppMode, request: EditRequest) {
  const initial = createProject(mode);
  if (!request.front) return initial;
  const doc = request.aspect
    ? resize(initial, initial.width, Math.min(240, Math.max(30, Math.round(initial.width / request.aspect))))
    : initial;
  const h = (W * doc.height) / doc.width;
  doc.front.layers = [artwork(request.front, '正面', h)];
  if (request.back) doc.back.layers = [artwork(request.back, '背面', h)];
  return doc;
}
const sessions = new Map<AppMode, DocumentState>();

// The parent keys the editor by product. Only plain project data survives a mode switch.
export function useProject(mode: AppMode, request: EditRequest) {
  const [state, setState] = useState(() => sessions.get(mode));
  const [status, setStatus] = useState('正在读取草稿');
  const group = useRef('');
  useEffect(() => {
    if (sessions.has(mode)) return;
    let live = true;
    const open = (saved?: Project) => {
      if (!live) return;
      const initial = { current: saved ?? fromPreview(mode, request), past: [], future: [] };
      sessions.set(mode, initial);
      setState(initial);
    };
    draft(mode)
      .then(open)
      .catch(() => open());
    return () => {
      live = false;
    };
  }, [mode]);
  useEffect(() => {
    if (!state) return;
    sessions.set(mode, state);
    setStatus('保存中…');
    let active = true;
    const save = () =>
      draft(mode, state.current)
        .then(() => {
          if (active) setStatus('草稿已保存');
        })
        .catch(() => {
          if (active) setStatus('仅本次会话保存');
        });
    let pending = true;
    const timer = setTimeout(() => {
      pending = false;
      void save();
    }, 350);
    const flush = () => {
      clearTimeout(timer);
      void save();
    };
    window.addEventListener('pagehide', flush);
    return () => {
      active = false;
      window.removeEventListener('pagehide', flush);
      clearTimeout(timer);
      if (pending && sessions.get(mode) === state)
        queueMicrotask(() => {
          if (sessions.get(mode) === state) void save();
        });
    };
  }, [mode, state]);
  function change(current: Project, key = '') {
    const merge = key && group.current === key;
    group.current = key;
    setState(
      (old) => old && { current, past: merge ? old.past : [...old.past.slice(-29), old.current], future: [] },
    );
  }
  function undo(redo = false) {
    group.current = '';
    setState((old) => {
      if (!old) return old;
      const { past, current, future } = old;
      if (redo)
        return future.length
          ? { past: [...past, current], current: future[0], future: future.slice(1) }
          : old;
      return past.length
        ? { past: past.slice(0, -1), current: past.at(-1)!, future: [current, ...future] }
        : old;
    });
  }
  return {
    state,
    status,
    change,
    undo,
    end: () => {
      group.current = '';
    },
  };
}

export function useImages(p?: Project) {
  const [images, setImages] = useState(new Map<string, HTMLImageElement>());
  const [failed, setFailed] = useState(false);
  const sources = Array.from(
    new Set(
      [...(p?.front.layers ?? []), ...(p?.back.layers ?? [])]
        .filter((l) => l.kind === 'image' && !scenes.includes(l.value))
        .map((l) => l.value),
    ),
  );
  const key = JSON.stringify(sources);
  useEffect(() => {
    let live = true;
    setFailed(false);
    Promise.all(sources.map(async (src) => [src, images.get(src) ?? (await loadImage(src))] as const))
      .then((entries) => {
        if (live) setImages(new Map(entries));
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [key]);
  return { images, ready: sources.every((src) => images.has(src)), failed };
}
