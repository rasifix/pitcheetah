import { useState } from 'react';
import { HttpApiError } from '../../api/client';
import { useRotateDeskCredentials } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export function useDeskAccess(eventId: string) {
  const rotateDeskCredentials = useRotateDeskCredentials(eventId);
  const [rotatedDeskCreds, setRotatedDeskCreds] = useState<{
    eventCode: string;
    password: string;
  } | null>(null);
  return { rotateDeskCredentials, rotatedDeskCreds, setRotatedDeskCreds };
}

export function DeskAccess({
  access,
  event,
}: {
  access: ReturnType<typeof useDeskAccess>;
  event: OrganizerEventDetailDto;
}) {
  const { t, s2 } = useI18n();
  const { rotateDeskCredentials, rotatedDeskCreds, setRotatedDeskCreds } =
    access;
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {s2.organizer.sharedDeskHeading}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={3}>
          <Stack gap={1}>
            <Text size="xs" tone="subtle" weight="bold">
              {s2.organizer.eventCode}
            </Text>
            <Text size="lg" weight="bold" tabular>
              {event.sharedDesk.eventCode}
            </Text>
          </Stack>

          {rotatedDeskCreds ? (
            <Alert tone="success" title={s2.organizer.newDeskPassword}>
              {s2.organizer.eventCode}:{' '}
              <strong>{rotatedDeskCreds.eventCode}</strong> ·
              {s2.organizer.deskPasswordLabel}:{' '}
              <strong data-testid="rotated-desk-password">
                {rotatedDeskCreds.password}
              </strong>
            </Alert>
          ) : (
            <Text size="xs" tone="muted">
              {s2.organizer.deskPasswordHint}
            </Text>
          )}

          <Inline justify="start">
            <Button
              variant="secondary"
              size="sm"
              loading={rotateDeskCredentials.isPending}
              onClick={() => {
                rotateDeskCredentials.reset();
                setConfirmOpen(true);
              }}
            >
              {s2.organizer.rotatePasswordBtn}
            </Button>
          </Inline>
        </Stack>
      </CardBody>

      <ConfirmDialog
        open={confirmOpen}
        busy={rotateDeskCredentials.isPending}
        title={s2.organizer.rotateDeskConfirmTitle}
        confirmLabel={s2.organizer.rotatePasswordBtn}
        cancelLabel={t.common.cancel}
        confirmVariant="primary"
        error={
          rotateDeskCredentials.error
            ? rotateDeskCredentials.error instanceof HttpApiError
              ? rotateDeskCredentials.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          rotateDeskCredentials.mutate(undefined, {
            onSuccess: (creds) => {
              setRotatedDeskCreds(creds);
              setConfirmOpen(false);
            },
          });
        }}
      >
        <Text size="sm">{s2.organizer.rotateDeskConfirmBody}</Text>
      </ConfirmDialog>
    </Card>
  );
}
