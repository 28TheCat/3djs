import type { HTMLAttributes, ReactNode, Ref } from 'react';
import MobilePanelHeading from './MobilePanelHeading';

type SidebarProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'nav' | 'aside' | 'main';
  title: string;
  headingActions?: ReactNode;
};

export default function StudioSidebar({
  as: Container = 'div', className, title, headingActions, children, ...props
}: SidebarProps) {
  return (
    <Container className={className ? `studio-panel ${className}` : 'studio-panel'} {...props}>
      <MobilePanelHeading title={title} desktop={!!headingActions}>
        {headingActions}
      </MobilePanelHeading>
      {children}
    </Container>
  );
}

export function StageControls({ toolsRef }: { toolsRef: Ref<HTMLDivElement> }) {
  return <div className="stage-controls" ref={toolsRef} />;
}
