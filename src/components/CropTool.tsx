import { useObjectUrl } from '../hooks/useObjectUrl';
import { downloadPng } from '../utils/download';
import { useEffect, useRef, useState } from 'react';
import { Crop, ImagePlus, X } from 'lucide-react';
import { useLocale } from '../i18n';
import ImageCropper from './ImageCropper';

export default function CropTool({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const source = useObjectUrl(file);

  function choose(files: FileList) {
    const image = Array.from(files).find((item) => item.type.startsWith('image/'));
    if (image) setFile(image);
  }

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  function download(canvas: HTMLCanvasElement) {
    const name = file?.name.replace(/\.[^.]+$/, '') || 'image';
    return downloadPng(canvas, name + '-crop');
  }

  return (
    <dialog
      className="crop-tool"
      ref={dialog}
      aria-label={t('图片裁剪')}
      onCancel={onClose}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        choose(event.dataTransfer.files);
      }}
      onPaste={(event) => choose(event.clipboardData.files)}
    >
      <header>
        <Crop size={19} />
        <strong>{t('图片裁剪')}</strong>
        <input
          hidden
          type="file"
          accept="image/*"
          ref={picker}
          onChange={(event) => {
            if (event.target.files) choose(event.target.files);
            event.target.value = '';
          }}
        />
        {source && <button onClick={() => picker.current?.click()}>{t('更换图片')}</button>}
        <button title={t('关闭裁剪工具')} onClick={onClose}>
          <X size={18} />
        </button>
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
        <button className="crop-drop" onClick={() => picker.current?.click()}>
          <ImagePlus size={40} />
          <strong>{t('选择图片')}</strong>
          <span>{t('拖入图片，或直接粘贴')}</span>
        </button>
      )}
    </dialog>
  );
}
