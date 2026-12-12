/// <reference types="vite/client" />

declare module 'virtual:wallpaper-runtime' {
  const script: string;
  export default script;
}

declare module '*.css';
declare module '*.glsl' {
  const value: string;
  export default value;
}
