import * as Primitive from '@radix-ui/react-popover';
import { cn } from '@/lib/utils';

export const Popover = Primitive.Root;
export const PopoverTrigger = Primitive.Trigger;
export const PopoverClose = Primitive.Close;

export function PopoverContent({ className, sideOffset = 5, collisionPadding = 8, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content data-slot="popover-content" sideOffset={sideOffset} collisionPadding={collisionPadding}
        className={cn('z-50 grid w-72 max-w-[calc(100vw-16px)] gap-3 rounded-lg border border-solid border-studio-line bg-studio-panel p-3 text-xs text-studio-text shadow-lg', className)}
        {...props} />
    </Primitive.Portal>
  );
}
