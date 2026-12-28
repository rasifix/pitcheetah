import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeskEvent, useDeskLogout } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, DropdownMenu, NavigationBar } from '../ui';

export function DeskShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { data: activeEvent } = useDeskEvent();
  const deskLogout = useDeskLogout();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDeskLogout = (afterSuccess?: () => void) => {
    deskLogout.mutate(undefined, {
      onSuccess: () => {
        afterSuccess?.();
        navigate('/desk/login');
      },
    });
  };

  return (
    <div>
      <NavigationBar
        tone="desk"
        brand={{
          to: activeEvent ? '/desk' : '/desk/login',
          name: t.appName,
          areaTag: t.nav.desk,
        }}
        menuLabels={{ open: t.common.openMenu, close: t.common.closeMenu }}
        links={
          activeEvent
            ? [
                {
                  to: '/desk',
                  label: activeEvent.name,
                  active: location.pathname === '/desk',
                },
              ]
            : []
        }
        rightSlot={
          activeEvent ? (
            <DropdownMenu
              tone="dark"
              label={t.nav.desk}
              items={[
                {
                  id: 'signout',
                  loading: deskLogout.isPending,
                  closeOnSelect: false,
                  label: t.actions.signOut,
                  danger: true,
                  onSelect: () => handleDeskLogout(),
                },
              ]}
            />
          ) : undefined
        }
        mobileMenuFooter={
          activeEvent
            ? (closeMenu) => (
                <Button
                  variant="danger"
                  size="md"
                  fullWidth
                  loading={deskLogout.isPending}
                  onClick={() => handleDeskLogout(closeMenu)}
                >
                  {t.actions.signOut}
                </Button>
              )
            : undefined
        }
      />
      {deskLogout.error && <Alert tone="danger">{t.common.actionFailed}</Alert>}
      <main>{children}</main>
    </div>
  );
}
