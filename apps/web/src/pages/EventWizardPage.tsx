import { failedRead, QueryFailure } from '../features/query-feedback';
import { Navigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';
import { VerifyEmailModal } from '../features/auth/VerifyEmailModal';
import { EventDetailsStep } from '../features/event-wizard/EventDetailsStep';
import { useEventWizard } from '../features/event-wizard/useEventWizard';
import {
  Alert,
  Button,
  Container,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';

export function EventWizardPage() {
  const { t } = useI18n();
  const wizard = useEventWizard();
  const { user, userLoading } = wizard;

  if (userLoading) {
    return (
      <Container size="sm">
        <Text tone="muted">Organisatorbereich wird geladen…</Text>
      </Container>
    );
  }

  if (failedRead(wizard.session)) return <QueryFailure query={wizard.session} />;
  if (!user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent('/organizer/events/new')}`}
        replace
      />
    );
  }

  return (
    <Container size="sm">
      <Stack gap={5}>
        <PageHeader
          backTo="/organizer"
          backLabel={t.organizer.dashboardTitle}
          eyebrow={t.organizer.dashboardEyebrow}
          title={t.organizer.wizardTitle}
        />

        {!user.canCreateEvents ? (
          <Alert tone="warning">{t.platformAdmin.pilotAccessRequired}</Alert>
        ) : !user.emailVerified ? (
          <Alert tone="warning" title={t.trainerPortal.verificationRequired}>
            <Inline justify="between" align="center" wrap gap={3}>
              <span>
                Bitte bestätige zuerst deine E-Mail-Adresse ({user.email}),
                bevor du einen neuen Anlass anlegst.
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => wizard.setVerifyModalOpen(true)}
              >
                Bestätigungscode eingeben
              </Button>
            </Inline>
          </Alert>
        ) : (
          <EventDetailsStep
            draft={wizard.draft}
            onChange={(patch) =>
              wizard.setDraft((current) => ({ ...current, ...patch }))
            }
            error={wizard.eventError}
            busy={wizard.busy}
            canProceed={wizard.canProceedEvent}
            onSubmit={() => void wizard.handleCreateEvent()}
          />
        )}

        <VerifyEmailModal
          open={wizard.verifyModalOpen}
          email={user.email}
          purpose="ACCOUNT"
          onClose={() => wizard.setVerifyModalOpen(false)}
        />
      </Stack>
    </Container>
  );
}
