import * as Primitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';

export const Dialog = Primitive.Root;
export const DialogTitle = Primitive.Title;
export const DialogClose = Primitive.Close;
export const DialogTrigger = Primitive.Trigger;
export const DialogDescription = Primitive.Description;

export function DialogContent({ className, children, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm" />
      <Primitive.Content aria-describedby={undefined} className={cn(
        'fixed inset-0 z-50 m-auto grid overflow-hidden rounded-lg border border-solid border-studio-line bg-studio-panel text-studio-text shadow-xl outline-none',
        className
      )} {...props}>
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  );
}
