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
  successors,
  setSuccessors,
  allSuccessorsValid,
  submitting,
  confirmOpen,
  onRequestClick,
}: {
  requiredItems: AccountDeletionHandoverRequirement[];
  successors: Record<string, string>;
  setSuccessors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  allSuccessorsValid: boolean;
  submitting: boolean;
  confirmOpen: boolean;
  onRequestClick: () => void;
}) {
  const { s2 } = useI18n();
  const a = s2.accountDeletion;

  return (
    <>
      <Alert tone="info">{a.activeUntilAccepted}</Alert>
      <Card>
        <CardBody>
          <Stack gap={4}>
            <Text weight="semibold">{a.impactHeading}</Text>
            {requiredItems.length === 0 ? (
              <Text>{a.noHandover}</Text>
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
                            ? a.roleOrganizer
                            : a.roleTrainer}
                        </Text>
                      </div>
                      <Input
                        label={a.successorEmail}
                        type="email"
                        maxLength={FIELD_MAX_LENGTH.email}
                        required
                        value={successors[key] ?? ''}
                        onChange={(event) =>
                          setSuccessors((current) => ({
                            ...current,
                            [key]: event.target.value,
                          }))
                        }
                      />
                    </div>
                  );
                })}
                <Text size="sm" tone="muted">
                  {a.cancelledTournamentNote}
                </Text>
              </>
            )}
            <Button
              variant="danger"
              loading={submitting && !confirmOpen}
              disabled={
                submitting ||
                (requiredItems.length > 0 && !allSuccessorsValid)
              }
              onClick={onRequestClick}
            >
              {a.requestButton}
            </Button>
          </Stack>
        </CardBody>
      </Card>
    </>
  );
}
