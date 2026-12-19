import type { ComponentProps, ReactNode } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

type Props = Omit<ComponentProps<typeof Collapsible>, 'children' | 'title'> & {
  heading: ReactNode;
  children: ReactNode;
};

export default function StudioSection({ heading, children, className, ...props }: Props) {
  return (
    <Collapsible className={['studio-section', className].filter(Boolean).join(' ')} {...props}>
      <CollapsibleTrigger className="section-trigger">{heading}</CollapsibleTrigger>
      <CollapsibleContent className="studio-section-content">{children}</CollapsibleContent>
    </Collapsible>
  );
}
