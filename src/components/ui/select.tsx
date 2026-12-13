import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

type Choice = string | number;
const encode = (value: Choice) => 'item:' + value;

export function Select({ value, onValueChange, children, disabled, ...props }: {
  value: Choice;
  onValueChange: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
}) {
  return (
    <SelectPrimitive.Root value={encode(value)} disabled={disabled}
      onValueChange={next => onValueChange(next.slice(5))}>
      <SelectPrimitive.Trigger {...props} className="ui-select flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded border border-solid border-studio-line bg-studio-field px-2 py-1 text-left text-xs font-normal text-studio-text hover:border-studio-accent disabled:opacity-50 max-[720px]:min-h-11 min-[721px]:min-h-8 [&>span:first-child]:truncate">
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon asChild><ChevronDown className="size-4 shrink-0" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={4} collisionPadding={8}
          className="z-[100] max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded border border-solid border-studio-line bg-studio-panel p-1 text-xs text-studio-text shadow-xl">
          <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export function SelectItem({ value, children }: { value: Choice; children: ReactNode }) {
  return (
    <SelectPrimitive.Item value={encode(value)} className="relative flex min-h-8 cursor-pointer items-center rounded-sm pr-3 pl-7 outline-none select-none data-[highlighted]:bg-studio-field data-[state=checked]:text-studio-accent max-[720px]:min-h-11">
      <SelectPrimitive.ItemIndicator className="absolute left-1.5"><Check size={14} /></SelectPrimitive.ItemIndicator>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}
