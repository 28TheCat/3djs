import { useState, type ReactNode } from 'react';
import { useLocale } from '../i18n';
import { Input } from './ui/input';
import { Label } from './ui/label';

const formats = {
  images: ['image/png', 'image/jpeg', 'image/webp'],
  transparent: ['image/png', 'image/webp'],
  png: ['image/png'],
} as const;

type Props = {
  children: ReactNode;
  className?: string;
  format?: keyof typeof formats;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
};

export default function MediaUpload({ children, className, format = 'images', multiple, disabled, onFiles }: Props) {
  const { t } = useLocale();
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const accepted: readonly string[] = formats[format];
  async function validate(files: File[]) {
    if (!files.length) return;
    setError('');
    if (files.some(file => !accepted.includes(file.type))) {
      setError('图片格式不支持');
      return;
    }
    setChecking(true);
    try {
      await Promise.all(files.map(async file => {
        const bitmap = await createImageBitmap(file);
        bitmap.close();
      }));
    } catch {
      setError('图片读取失败');
      return;
    } finally {
      setChecking(false);
    }
    onFiles(files);
  }
  return (
    <>
      <Label className={className}>
        {children}
        <Input type="file" accept={accepted.join(',')} multiple={multiple} disabled={disabled || checking}
          onChange={event => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = '';
            void validate(files);
          }} />
      </Label>
      {error && <span role="alert">{t(error)}</span>}
    </>
  );
}
