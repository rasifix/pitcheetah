import type { PlatformAdminUser } from '../../api/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useI18n } from '../../i18n/I18nContext';
import { Card, CardBody, Stack, Text } from '../../components/ui';
import styles from './PlatformAdminTabs.module.css';

export function PlatformAdminUserDetails({ user, onClose }: { user: PlatformAdminUser; onClose: () => void }) {
  const { t } = useI18n();

  return (
    <Card>
      <CardBody>
        <Stack gap={3}>
          <div className={styles.detailHeading}>
            <div className={styles.detailIdentity}>
              <Text size="lg" weight="semibold">{user.name}</Text>
              <Text size="sm" tone="muted">{user.email}</Text>
            </div>
            <button
              type="button"
              className={styles.closeDetail}
              aria-label={t.platformAdmin.closeUserDetails}
              onClick={onClose}
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          </div>
          <dl className={styles.detailList}>
            <div><dt>{t.platformAdmin.createdAt}</dt><dd>{new Date(user.createdAt).toLocaleDateString('de-CH')}</dd></div>
            <div><dt>{t.platformAdmin.defaultClub}</dt><dd>{user.defaultClubName ?? '—'}{user.defaultClubSfvClubNumber ? ` · ${user.defaultClubSfvClubNumber}` : ''}</dd></div>
            <div><dt>{t.platformAdmin.eventRoles}</dt><dd>{user.eventRoles.length}</dd></div>
          </dl>
          <div>
            <Text weight="semibold">{t.platformAdmin.eventRoles}</Text>
            {user.eventRoles.length ? (
              <ul className={styles.roleList}>
                {user.eventRoles.map((role) => (
                  <li key={role.eventId}>
                    <span>{role.eventName}</span>
                    <span className={styles.roleLabels}>
                      {role.roles.map((item) => item === 'ORGANIZER' ? t.roles.organizer : t.roles.trainer).join(' · ')}
                    </span>
                    {role.trainerRelationship && (
                      <span className={styles.roleRelationship}>
                        {role.trainerRelationship === 'SUBMITTER' ? t.platformAdmin.trainerAsSubmitter : role.trainerRelationship === 'ASSIGNED_COACH' ? t.platformAdmin.trainerAsCoach : t.platformAdmin.trainerAsBoth}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : <Text size="sm" tone="muted">—</Text>}
          </div>
        </Stack>
      </CardBody>
    </Card>
  );
}
