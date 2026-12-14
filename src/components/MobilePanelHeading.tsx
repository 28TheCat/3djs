import { useState, type ReactNode } from 'react';
import { ChevronUp } from 'lucide-react';
import { Button } from './ui/button';

type Props = { title: string; desktop?: boolean; children?: ReactNode };

export default function MobilePanelHeading({ title, desktop, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <h1 className={desktop ? 'panel-heading spire-heading' : 'panel-heading mobile-heading'}>
      {desktop && <span>{title}</span>}
      <Button type="button" variant="ghost" className="mobile-panel-toggle"
        aria-expanded={open} onClick={() => setOpen(value => !value)}>
        {title} <ChevronUp />
      </Button>
      {children}
    </h1>
  );
}
