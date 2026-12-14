import { cn } from '@/lib/utils';

export function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  const field = type !== 'color' && type !== 'file' && type !== 'hidden';
  return <input data-slot="input" type={type} className={cn(field && 'ui-field', className)} {...props} />;
}
