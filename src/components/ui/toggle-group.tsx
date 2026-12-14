import * as Primitive from '@radix-ui/react-toggle-group';
import { cn } from '@/lib/utils';
import { buttonVariants } from './button';

export const ToggleGroup = Primitive.Root;

export function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item data-slot="toggle-group-item"
    className={cn(buttonVariants(), 'data-[state=on]:text-studio-accent', className)} {...props} />;
}
