import type { ReactNode } from 'react';
import { Button } from './ui/button';
import { useLocale } from '../i18n';

type Props = {
  action: 'edit' | 'back';
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
  children?: ReactNode;
};

export default function EditorAction({ action, onClick, disabled, busy, children }: Props) {
  const { t } = useLocale();
  return (
    <Button type="button" variant={action === 'back' ? 'ghost' : 'default'}
      className="controls__btn" disabled={disabled || busy} aria-busy={busy || undefined} onClick={onClick}>
      {children ?? t(action === 'edit' ? '编辑' : '← 返回编辑')}
    </Button>
  );
}
