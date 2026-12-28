import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import type { AccountDeletionHandoverRequirement } from '../../api/client';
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

export function DeletionImpactCard({
  requiredItems,
  draft,
  submit,
}: {
  requiredItems: AccountDeletionHandoverRequirement[];
  draft: {
    successors: Record<string, string>;
    onChange: (key: string, email: string) => void;
    allValid: boolean;
  };
  submit: {
    submitting: boolean;
    confirmOpen: boolean;
    onRequestClick: () => void;
  };
}) {
  const { t } = useI18n();

  return (
    <>
      <Alert tone="info">{t.accountDeletion.activeUntilAccepted}</Alert>
      <Card>
        <CardBody>
          <Stack gap={4}>
            <Text weight="semibold">{t.accountDeletion.impactHeading}</Text>
            {requiredItems.length === 0 ? (
              <Text>{t.accountDeletion.noHandover}</Text>
            ) : (
              <>
                {requiredItems.map((item) => {
                  const key = `${item.scopeId}:${item.role}`;
                  return (
                    <div className={styles.requirement} key={key}>
                      <div>
                        <Text weight="semibold">{item.scopeName}</Text>
                        <Text size="sm" tone="muted">
                          {item.role === 'ORGANIZER'
                            ? t.roles.organizer
                            : t.roles.trainer}
                        </Text>
                      </div>
                      <Input
                        label={t.accountDeletion.successorEmail}
                        type="email"
                        maxLength={FIELD_MAX_LENGTH.email}
                        required
                        value={draft.successors[key] ?? ''}
                        onChange={(event) =>
                          draft.onChange(key, event.target.value)
                        }
                      />
                    </div>
                  );
                })}
                <Text size="sm" tone="muted">
                  {t.accountDeletion.cancelledTournamentNote}
                </Text>
              </>
            )}
            <Button
              variant="danger"
              loading={submit.submitting && !submit.confirmOpen}
              disabled={
                submit.submitting ||
                (requiredItems.length > 0 && !draft.allValid)
              }
              onClick={submit.onRequestClick}
            >
              {t.accountDeletion.requestButton}
            </Button>
          </Stack>
        </CardBody>
      </Card>
    </>
  );
}
