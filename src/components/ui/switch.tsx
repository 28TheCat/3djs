import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root className={cn('peer inline-flex min-h-0 h-5 p-0 border-solid w-9 shrink-0 cursor-pointer items-center rounded-full border border-studio-line bg-studio-field transition-colors data-[state=checked]:border-studio-accent data-[state=checked]:bg-studio-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent disabled:cursor-not-allowed disabled:opacity-50', className)} {...props}>
      <SwitchPrimitive.Thumb className="pointer-events-none block size-4 rounded-full bg-studio-text shadow transition-transform data-[state=checked]:translate-x-[17px] data-[state=unchecked]:translate-x-px" />
    </SwitchPrimitive.Root>
  );
}
