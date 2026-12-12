import { strToU8, zipSync } from 'fflate';
import runtime from 'virtual:wallpaper-runtime';
import type { WallpaperConfig } from './config';

async function embedImage(url: string): Promise<string> {
  if (url.startsWith('data:')) return url;
  const response = await fetch(url);
  if (!response.ok) throw new Error('无法读取卡图');
  const image = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(image);
  });
}

export async function exportWallpaper(config: WallpaperConfig) {
  const [front, back, mask] = await Promise.all([
    embedImage(config.front),
    embedImage(config.back),
    embedImage(config.mask),
  ]);
  const json = JSON.stringify({ ...config, front, back, mask }).replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>互动卡牌壁纸</title>
<style>
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
  body { background: radial-gradient(ellipse at 62% 43%, #263761, #111b33 51%, #070c18 100%); }
  canvas { display: block; }
  #card-fallback { position: absolute; width: min(${config.cardSize.width * 48}vh, 80vw);
    aspect-ratio: ${config.cardSize.width} / ${config.cardSize.height}; object-fit: cover;
    top: 50%; left: 50%; transform: translate(-50%, -50%);
    border-radius: ${config.cornerRadius * 100}%; }
</style>
</head>
<body>
<img id="card-fallback" alt="">
<script id="card-config" type="application/json">${json}</script>
<script>${runtime.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
  const archive = zipSync({
    'index.html': strToU8(html),
    '导入说明.txt': strToU8(
      '解压 ZIP 后，用浏览器打开 index.html 可以预览。\r\n' +
      'Wallpaper Engine：在壁纸编辑器中创建壁纸，选择解压后的 index.html，再应用壁纸。\r\n' +
      'Lively Wallpaper：添加壁纸时选择 index.html，根据需要开启鼠标交互。\r\n' +
      '鼠标移动使卡片倾斜，点击卡片翻面。壁纸宿主需要转发鼠标事件。\r\n',
    ),
  });
  const url = URL.createObjectURL(new Blob([new Uint8Array(archive)], { type: 'application/zip' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Cardframe-Windows-Wallpaper.zip';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
