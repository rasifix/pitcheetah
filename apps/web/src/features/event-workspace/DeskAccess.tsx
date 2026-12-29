import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export interface RotatedDeskCredentials {
  eventCode: string;
  password: string;
}

export function DeskAccess({
  event,
  rotatedDeskCreds,
  onRotatedDeskCreds,
}: {
  event: OrganizerEventDetailDto;
  rotatedDeskCreds: RotatedDeskCredentials | null;
  onRotatedDeskCreds: (creds: RotatedDeskCredentials) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const rotateDeskCredentials = useRotateDeskCredentials(event.id);
  const setRotatedDeskCreds = onRotatedDeskCreds;
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.organizer.sharedDeskHeading}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={3}>
          <Stack gap={1}>
            <Text size="xs" tone="subtle" weight="bold">
              {t.fields.eventCode}
            </Text>
            <Text size="lg" weight="bold" tabular>
              {event.sharedDesk.eventCode}
            </Text>
          </Stack>

          {rotatedDeskCreds ? (
            <Alert tone="success" title={t.organizer.newDeskPassword}>
              {t.fields.eventCode}:{' '}
              <strong>{rotatedDeskCreds.eventCode}</strong> ·
              {t.fields.password}:{' '}
              <strong data-testid="rotated-desk-password">
                {rotatedDeskCreds.password}
              </strong>
            </Alert>
          ) : (
            <Text size="xs" tone="muted">
              {t.organizer.deskPasswordHint}
            </Text>
          )}

          <Inline justify="start" gap={2} wrap>
            <Button
              variant="secondary"
              size="sm"
              loading={rotateDeskCredentials.isPending}
              onClick={() => {
                rotateDeskCredentials.reset();
                setConfirmOpen(true);
              }}
            >
              {t.organizer.rotatePasswordBtn}
            </Button>
            <Link
              to={
                event.tournaments[0]
                  ? `/demo?eventId=${encodeURIComponent(event.id)}&tournamentId=${encodeURIComponent(event.tournaments[0].id)}`
                  : '/demo'
              }
            >
              <Button variant="ghost" size="sm">
                {t.demo.launchFromDeskSettings}
              </Button>
            </Link>
          </Inline>
        </Stack>
      </CardBody>

      <ConfirmDialog
        open={confirmOpen}
        busy={rotateDeskCredentials.isPending}
        title={t.organizer.rotateDeskConfirmTitle}
        confirm={{ label: t.organizer.rotatePasswordBtn, variant: "primary", onConfirm: () => {
          rotateDeskCredentials.mutate(undefined, {
            onSuccess: (creds) => {
              setRotatedDeskCreds(creds);
              setConfirmOpen(false);
              notifySuccess(t.common.changesSaved);
            },
          });
        } }}
        cancelLabel={t.actions.cancel}
        error={
          rotateDeskCredentials.error
            ? rotateDeskCredentials.error instanceof HttpApiError
              ? rotateDeskCredentials.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmOpen(false)}
      >
        <Text size="sm">{t.organizer.rotateDeskConfirmBody}</Text>
      </ConfirmDialog>
    </Card>
  );
}
