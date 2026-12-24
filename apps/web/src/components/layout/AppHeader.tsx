import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, NavigationBar, NavUserStatus, Stack, Text } from '../ui';
import styles from './AppHeader.module.css';

export function AppHeader() {
  const { t, s2, ta } = useI18n();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = (afterSuccess?: () => void) => {
    logout.mutate(undefined, {
      onSuccess: () => {
        afterSuccess?.();
        if (location.pathname.startsWith('/organizer')) {
          navigate('/login?redirect=%2Forganizer');
        } else if (location.pathname.startsWith('/trainer')) {
          navigate('/');
        }
      },
    });
  };

  const links = [
    {
      to: '/',
      label: t.nav.directory,
      active:
        location.pathname === '/' ||
        location.pathname.startsWith('/events') ||
        location.pathname.startsWith('/tournaments'),
    },
    {
      to: '/trainer',
      label: user ? ta.navLoggedInPrefix : ta.navLabel,
      active: location.pathname.startsWith('/trainer'),
    },
    {
      to: '/organizer',
      label: s2.navOrganizer,
      active: location.pathname.startsWith('/organizer'),
    },
    ...(user?.platformAdmin ? [{ to: '/platform-admin', label: s2.platformAdmin.title, active: location.pathname.startsWith('/platform-admin') }] : []),
  ];

  return (
    <>
    <NavigationBar
      tone="public"
      brandTo="/"
      brandName={t.appName}
      links={links}
      menuOpenLabel={t.nav.openMenu}
      menuCloseLabel={t.nav.closeMenu}
      rightSlot={
        user ? (
          <NavUserStatus
            tone="light"
            name={user.name || user.email}
            logoutLabel={ta.signOutBtn}
            profileLabel={s2.profile.title}
            loading={logout.isPending}
            onLogout={() => handleLogout()}
          />
        ) : (
          <Link to="/login">
            <Button variant="secondary" size="sm">
              {s2.organizer.signInBtn}
            </Button>
          </Link>
        )
      }
      mobileMenuFooter={(closeMenu) =>
        user ? (
          <Stack gap={2}>
            <Link className={styles.profileLink} to="/profile" onClick={closeMenu}>
            <Text size="sm" weight="semibold">
              {user.name || user.email}
            </Text>
            </Link>
            <Button
              variant="secondary"
              size="md"
              fullWidth
              loading={logout.isPending}
              onClick={() => handleLogout(closeMenu)}
            >
              {ta.signOutBtn}
            </Button>
          </Stack>
        ) : (
          <Link to="/login" onClick={closeMenu}>
            <Button variant="primary" size="md" fullWidth>
              {s2.organizer.signInBtn}
            </Button>
          </Link>
        )
      }
    />
    {logout.isError && <Alert tone="danger">{t.common.actionFailed}</Alert>}
    </>
  );
}
