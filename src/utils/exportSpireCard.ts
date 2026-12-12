import { downloadPng } from './download';

export function exportSpireCard(canvas: HTMLCanvasElement, title: string) {
  return downloadPng(canvas, title.trim() || '杀戮尖塔自制卡');
}
