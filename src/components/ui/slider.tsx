import * as SliderPrimitive from '@radix-ui/react-slider';

export function Slider({ value, onValueChange, 'aria-label': label, ...props }: {
  min: number;
  max: number;
  step?: number;
  value: number;
  disabled?: boolean;
  'aria-label': string;
  onValueChange: (value: number) => void;
  onValueCommit?: () => void;
}) {
  return (
    <SliderPrimitive.Root data-slot="slider" {...props} value={[value]} onValueChange={([next]) => onValueChange(next)}
      className="relative flex h-6 w-full min-w-0 cursor-pointer touch-none items-center select-none data-[disabled]:cursor-default data-[disabled]:opacity-45 max-[720px]:h-10">
      <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-studio-line">
        <SliderPrimitive.Range className="absolute h-full bg-studio-accent" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb aria-label={label} className="block size-3.5 rounded-full border border-solid border-studio-accent bg-studio-text shadow-sm focus-visible:ring-2 focus-visible:ring-studio-accent max-[720px]:size-5" />
    </SliderPrimitive.Root>
  );
}
