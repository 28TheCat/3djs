import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva('ui-button', {
  variants: {
    variant: {
      default: 'ui-primary',
      outline: 'ui-outline',
      ghost: 'ui-ghost',
      link: 'ui-link',
    },
    size: { default: 'ui-regular', icon: 'ui-icon', compact: 'ui-compact' },
  },
  defaultVariants: { variant: 'outline', size: 'default' },
});

type ButtonProps = React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & {
  asChild?: boolean;
};

export function Button({ asChild, className, variant, size, type, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button';
  return <Component data-slot="button" type={asChild ? undefined : type ?? 'button'}
    className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
