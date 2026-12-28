import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Button, NavigationBar, NavUserStatus, Stack, Text } from '../ui';
import styles from './AppHeader.module.css';

export function AppHeader() {
  const { t } = useI18n();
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
      label: t.fields.tournaments,
      active:
        location.pathname === '/' ||
        location.pathname.startsWith('/events') ||
        location.pathname.startsWith('/tournaments'),
    },
    {
      to: '/trainer',
      label: user ? t.roles.trainer : t.roles.trainer,
      active: location.pathname.startsWith('/trainer'),
    },
    {
      to: '/organizer',
      label: t.roles.organizer,
      active: location.pathname.startsWith('/organizer'),
    },
    ...(user?.platformAdmin ? [{ to: '/platform-admin', label: t.roles.platformAdmin, active: location.pathname.startsWith('/platform-admin') }] : []),
  ];

  return (
    <>
    <NavigationBar
      tone="public"
      brandTo="/"
      brandName={t.appName}
      links={links}
      menuOpenLabel={t.common.openMenu}
      menuCloseLabel={t.common.closeMenu}
      rightSlot={
        user ? (
          <NavUserStatus
            tone="light"
            name={user.name || user.email}
            profileTo="/profile"
            logoutLabel={t.actions.signOut}
            profileLabel={t.profile.title}
            loading={logout.isPending}
            onLogout={() => handleLogout()}
          />
        ) : (
          <Link to="/login">
            <Button variant="secondary" size="sm">
              {t.actions.signIn}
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
              {t.actions.signOut}
            </Button>
          </Stack>
        ) : (
          <Link to="/login" onClick={closeMenu}>
            <Button variant="primary" size="md" fullWidth>
              {t.actions.signIn}
            </Button>
          </Link>
        )
      }
    />
    {logout.isError && <Alert tone="danger">{t.common.actionFailed}</Alert>}
    </>
  );
}
