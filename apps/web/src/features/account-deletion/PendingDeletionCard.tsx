import {
  FIELD_MAX_LENGTH,
  isValidEmail,
} from '@pitcheetah/shared/domain/validation';
import type {
  AccountDeletionHandover,
  AccountDeletionRequest,
} from '../../api/client';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Input,
  Stack,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import styles from './AccountDeletion.module.css';

export function PendingDeletionCard({
  pending,
  replacementDrafts,
  setReplacementDrafts,
  savingHandoverId,
  replacePending,
  cancelPending,
  onSaveReplacement,
  onCancelRequest,
}: {
  pending: AccountDeletionRequest;
  replacementDrafts: Record<string, string>;
  setReplacementDrafts: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  savingHandoverId?: string;
  replacePending: boolean;
  cancelPending: boolean;
  onSaveReplacement: (handover: AccountDeletionHandover) => void;
  onCancelRequest: () => void;
}) {
  const { t } = useI18n();

  return (
    <>
      <Alert tone="info">{t.accountDeletion.activeUntilAccepted}</Alert>
      <Card>
        <CardBody>
          <Stack gap={4}>
            <Text weight="semibold">{t.accountDeletion.impactHeading}</Text>
            {pending.handovers.map((handover) => {
              const draftEmail =
                replacementDrafts[handover.id] ?? handover.successorEmail;
              const savingThisRow =
                replacePending && savingHandoverId === handover.id;
              return (
                <div className={styles.handover} key={handover.id}>
                  <div className={styles.handoverHeading}>
                    <div>
                      <Text weight="semibold">
                        {handover.scopeName ?? handover.scopeId}
                      </Text>
                      <Text size="sm" tone="muted">
                        {handover.role === 'ORGANIZER'
                          ? t.roles.organizer
                          : t.roles.trainer}
                      </Text>
                    </div>
                    <span
                      className={
                        handover.status === 'ACCEPTED'
                          ? styles.accepted
                          : styles.pending
                      }
                    >
                      {handover.status === 'ACCEPTED' ? t.accountDeletion.accepted : t.accountDeletion.pending}
                    </span>
                  </div>
                  {handover.status === 'PENDING' && (
                    <form
                      className={styles.replacement}
                      onSubmit={(event) => {
                        event.preventDefault();
                        onSaveReplacement(handover);
                      }}
                    >
                      <Input
                        label={t.accountDeletion.successorEmail}
                        type="email"
                        maxLength={FIELD_MAX_LENGTH.email}
                        required
                        value={draftEmail}
                        onChange={(event) =>
                          setReplacementDrafts((current) => ({
                            ...current,
                            [handover.id]: event.target.value,
                          }))
                        }
                      />
                      <Button
                        size="sm"
                        loading={savingThisRow}
                        disabled={replacePending || !isValidEmail(draftEmail)}
                        type="submit"
                      >
                        {t.accountDeletion.replaceButton}
                      </Button>
                    </form>
                  )}
                  {handover.status === 'ACCEPTED' && (
                    <Text size="sm" tone="muted">
                      {handover.successorEmail}
                    </Text>
                  )}
                </div>
              );
            })}
            <Button
              variant="secondary"
              loading={cancelPending}
              disabled={replacePending}
              onClick={onCancelRequest}
            >
              {t.accountDeletion.cancelRequest}
            </Button>
          </Stack>
        </CardBody>
      </Card>
    </>
  );
}
