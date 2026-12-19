import { Button } from './ui/button';
import { useLocale } from '../i18n';
import { finishes } from '../shaders/surfaceFinish';
import type { Project, Side } from '../workbench/project';

export function getMaterialName(project: Project, side: Side = 'front') {
  return finishes[project[side].finish];
}

type Props = {
  name?: string;
  onOpen: (materials: boolean) => void;
  disabled?: boolean;
};

export default function MaterialAction({ name, onOpen, disabled }: Props) {
  const { t } = useLocale();
  return (
    <Button type="button" className="controls__btn" disabled={disabled} onClick={() => onOpen(true)}>
      {t('材质')}{name && <> · {t(name)}</>}
    </Button>
  );
}
