import type { PlatformAdminUser } from '../../api/client';
import { useI18n } from '../../i18n/I18nContext';
import { DropdownMenu, Text } from '../../components/ui';
import type { DropdownMenuItem } from '../../components/ui';

export function PlatformAdminUserActions({
  user,
  onAppoint,
  onInvite,
}: {
  user: PlatformAdminUser;
  onAppoint: (user: PlatformAdminUser) => void;
  onInvite: (user: PlatformAdminUser) => void;
}) {
  const { t } = useI18n();
  const items: DropdownMenuItem[] = [
    ...(!user.platformAdmin && user.emailVerified ? [{
      id: 'appoint-admin',
      label: t.platformAdmin.assignAdmin,
      onSelect: () => onAppoint(user),
    }] : []),
    ...(!user.canCreateEvents ? [{
      id: 'invite-pilot',
      label: t.platformAdmin.inviteToPilot,
      onSelect: () => onInvite(user),
      dividerBefore: !user.platformAdmin && user.emailVerified,
    }] : []),
  ];

  return items.length ? (
    <DropdownMenu
      label="⋯"
      ariaLabel={t.platformAdmin.userActions.replace('{name}', user.name)}
      tone="light"
      fixed
      items={items}
    />
  ) : <Text size="sm" tone="muted">—</Text>;
}
