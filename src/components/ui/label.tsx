import { cn } from '@/lib/utils';

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return <label data-slot="label" className={cn('has-[:disabled]:cursor-default', className)} {...props} />;
}
