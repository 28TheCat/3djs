export function downloadBlob(blob: Blob, filename: string) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  try {
    link.href = url;
    link.download = filename.replace(/[\\/:*?"<>|]/g, '_');
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Give the browser time to start reading larger GIF and ZIP downloads.
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

export async function downloadPng(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Canvas could not be encoded as PNG');
  downloadBlob(blob, name + '.png');
}
