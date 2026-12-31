import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { Drawer } from './Drawer';
import styles from './WorkspaceSidebarLayout.module.css';

export interface WorkspaceSidebarLayoutProps {
  renderSidebar: (closeMobile: () => void, isMobileDrawer?: boolean) => ReactNode;
  collapsed?: boolean;
  activeLabel: string;
  mobileNavTitle: string;
  mobileToggleLabel: string;
  mobileCloseLabel: string;
  children: ReactNode;
}

export function WorkspaceSidebarLayout({
  renderSidebar,
  collapsed = false,
  activeLabel,
  mobileNavTitle,
  mobileToggleLabel,
  mobileCloseLabel,
  children,
}: WorkspaceSidebarLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <div className={`${styles.layout} ${collapsed ? styles.layoutCollapsed : ''}`}>
      <div className={styles.mobileBar}>
        <span className={styles.mobileActiveLabel}>{activeLabel}</span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setMobileOpen(true)}
        >
          {mobileToggleLabel}
        </Button>
      </div>

      <aside className={styles.sidebar}>{renderSidebar(closeMobile, false)}</aside>

      <div className={styles.main}>{children}</div>

      <Drawer
        open={mobileOpen}
        title={mobileNavTitle}
        closeLabel={mobileCloseLabel}
        onClose={closeMobile}
      >
        {renderSidebar(closeMobile, true)}
      </Drawer>
    </div>
  );
}
