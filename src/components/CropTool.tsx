import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { downloadPng } from '../utils/download';
import { useRef, useState } from 'react';
import { Crop, ImagePlus, X } from 'lucide-react';
import { useLocale } from '../i18n';
import ImageCropper from './ImageCropper';

export default function CropTool({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const source = useObjectUrl(file);

  function choose(files: FileList) {
    const image = Array.from(files).find((item) => item.type.startsWith('image/'));
    if (image) setFile(image);
  }

  function download(canvas: HTMLCanvasElement) {
    const name = file?.name.replace(/\.[^.]+$/, '') || 'image';
    return downloadPng(canvas, name + '-crop');
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent
      className="crop-tool"
      aria-label={t('图片裁剪')}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        choose(event.dataTransfer.files);
      }}
      onPaste={(event) => choose(event.clipboardData.files)}
    >
      <DialogTitle className="sr-only">{t('图片裁剪')}</DialogTitle>
      <header>
        <Crop size={19} />
        <strong>{t('图片裁剪')}</strong>
        <Input
          hidden
          type="file"
          accept="image/*"
          ref={picker}
          onChange={(event) => {
            if (event.target.files) choose(event.target.files);
            event.target.value = '';
          }}
        />
        {source && <Button onClick={() => picker.current?.click()}>{t('更换图片')}</Button>}
        <Button size="icon" title={t('关闭裁剪工具')} onClick={onClose}>
          <X size={18} />
        </Button>
      </header>
      {source ? (
        <ImageCropper
          source={source}
          title={file?.name ?? t('图片裁剪')}
          applyLabel={t('导出 PNG')}
          onApply={download}
          onCancel={onClose}
        />
      ) : (
        <Button className="crop-drop" onClick={() => picker.current?.click()}>
          <ImagePlus size={40} />
          <strong>{t('选择图片')}</strong>
          <span>{t('拖入图片，或直接粘贴')}</span>
        </Button>
      )}
    </DialogContent>
    </Dialog>
  );
}
