import { createContext } from 'react';

// A new visit needs a fresh WebGL root even if a rapid switch skips the hidden render.
export const PreviewSession = createContext<number | null>(0);
