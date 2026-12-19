import { Label } from '@/components/ui/label';
import { Slider as RangeSlider } from '@/components/ui/slider';

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  displayValue?: string;
  disabled?: boolean;
  onChange: (v: number) => void;
};

export function Slider({
  label,
  min,
  max,
  step,
  value,
  displayValue,
  disabled,
  onChange,
}: SliderProps) {
  return (
    <Label className={`slider${disabled ? ' slider--disabled' : ''}`}>
      <span className="slider__label">
        <span>{label}</span>
        <span className="slider__value">{displayValue ?? value.toFixed(2)}</span>
      </span>
      <RangeSlider aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onValueChange={next => onChange(next)}
      />
    </Label>
  );
}


