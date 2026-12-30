import { failedRead, QueryFailure } from '../features/query-feedback';
import { Navigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';
import { VerifyEmailModal } from '../features/auth';
import { EventDetailsStep, useEventWizard } from '../features/event-wizard';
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
        <Text tone="muted">{t.organizer.loadingArea}</Text>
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
    <>
      <PageHeader
        variant="banner"
        containerSize="sm"
        breadcrumbs={[
          { to: '/organizer', label: t.organizer.dashboardTitle },
          { label: t.organizer.newEventBreadcrumb },
        ]}
        title={t.organizer.wizardTitle}
      />
      <Container size="sm">
        <Stack gap={5}>

        {!user.canCreateEvents ? (
          <Alert tone="warning">{t.platformAdmin.pilotAccessRequired}</Alert>
        ) : !user.emailVerified ? (
          <Alert tone="warning" title={t.trainerPortal.verificationRequired}>
            <Inline justify="between" align="center" wrap gap={3}>
              <span>
                {t.emailVerification.eventWizardVerifyPrompt.replace(
                  '{email}',
                  user.email,
                )}
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => wizard.setVerifyModalOpen(true)}
              >
                {t.emailVerification.enterVerificationCodeBtn}
              </Button>
            </Inline>
          </Alert>
        ) : (
          <EventDetailsStep
            draft={wizard.draft}
            onChange={wizard.patchDraft}
            submitState={{
              error: wizard.eventError,
              busy: wizard.busy,
              canProceed: wizard.canProceedEvent,
            }}
            onSubmit={() => void wizard.handleCreateEvent()}
          />
        )}

        <VerifyEmailModal
          open={wizard.verifyModalOpen}
          target={{ email: user.email, purpose: 'ACCOUNT' }}
          onClose={() => wizard.setVerifyModalOpen(false)}
        />
      </Stack>
    </Container>
    </>
  );
}
