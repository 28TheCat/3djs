import { useLocale } from '../i18n';
import ImageCropper from './ImageCropper';

type Props = {
  side: 'front' | 'back';
  source: string;
  defaultAspect: number;
  onApply: (url: string, aspect: number, side: 'front' | 'back') => void;
  onCancel: () => void;
};

export default function CardCropControls({ side, source, defaultAspect, onApply, onCancel }: Props) {
  const { t } = useLocale();
  return (
    <ImageCropper
      source={source}
      title={t('裁剪') + t(side === 'front' ? '正面' : '背面')}
      initial={{ aspect: defaultAspect, zoom: 1, x: 50, y: 50 }}
      longestSide={1200}
      ratios={[
        { value: defaultAspect, label: t(side === 'back' ? '与正面相同' : '原图') },
        ...(side === 'back' ? [{ value: 0, label: t('背面原图') }] : []),
        { value: 63 / 88, label: t('63:88 实体卡牌') },
        { value: 2 / 3, label: t('2:3 竖卡') },
        { value: 1, label: t('1:1 方卡') },
        { value: 3 / 2, label: t('3:2 横卡') },
      ]}
      onCancel={onCancel}
      onApply={(output) => onApply(output.toDataURL('image/png'), output.width / output.height, side)}
    />
  );
}
