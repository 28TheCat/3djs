import { spireFiles, spireDecks } from './spireFiles.mjs';
import { build, defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

function wallpaperBundle(): Plugin {
  const id = '\0virtual:wallpaper-runtime';
  return {
    name: 'wallpaper-bundle',
    resolveId(source) {
      if (source === 'virtual:wallpaper-runtime') return id;
    },
    async load(source) {
      if (source !== id) return;
      const result = await build({
        configFile: false,
        publicDir: false,
        build: {
          write: false,
          lib: { entry: 'src/wallpaper/runtime.ts', name: 'CardWallpaper', formats: ['iife'] },
        },
      });
      const output = Array.isArray(result) ? result[0] : result;
      if (!output || !('output' in output)) {
        throw new Error('Expected a single wallpaper build');
      }
      const chunk = output.output.find((item) => item.type === 'chunk');
      if (!chunk) throw new Error('Wallpaper build is missing its script');
      for (const moduleId of Object.keys(chunk.modules)) this.addWatchFile(moduleId);
      return 'export default ' + JSON.stringify(chunk.code);
    },
  };
}

export default defineConfig({
  // Served from https://28thecat.github.io/card-studio/ on GitHub Pages.
  base: '/card-studio/',
  define: { __SPIRE_LAYERS__: JSON.stringify(spireFiles.filter(path => !path.includes('/artworks/'))) },
  plugins: [react(), tailwindcss(), spireDecks(), wallpaperBundle()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    host: true,
    port: 5173,
  },
});
