import { useState } from 'react';
import { useRequestEmailVerification } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { VerifyEmailModal } from '../auth';
import { Alert, Button, Inline } from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';

export function ContactVerification({
  event,
}: {
  event: OrganizerEventDetailDto;
}) {
  const { t, s2 } = useI18n();
  const requestVerification = useRequestEmailVerification();
  const [contactVerificationSent, setContactVerificationSent] = useState(false);
  const [contactVerifyModalOpen, setContactVerifyModalOpen] = useState(false);
  return (
    <>
      {requestVerification.error && <Alert tone="danger">{t.common.actionFailed}</Alert>}
      {!event.contactEmailVerified && (
        <Alert tone="warning" title={s2.organizer.contactWarning}>
          <Inline justify="between" align="center" wrap gap={3}>
            <span>
              {s2.organizer.verifyBeforePublish}{' '}
              <strong>{event.contactEmail}</strong>
              {contactVerificationSent && ' ' + s2.organizer.contactSent}
            </span>
            <Inline gap={2} wrap>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setContactVerifyModalOpen(true)}
              >
                {s2.organizer.enterContactCode}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={requestVerification.isPending}
                onClick={() => {
                  setContactVerificationSent(false);
                  requestVerification.mutate(
                    { purpose: 'EVENT_CONTACT', targetId: event.id },
                    { onSuccess: () => setContactVerificationSent(true) },
                  );
                }}
              >
                {s2.organizer.resendContactCode}
              </Button>
            </Inline>
          </Inline>
        </Alert>
      )}
      <VerifyEmailModal
        open={contactVerifyModalOpen}
        email={event.contactEmail}
        purpose="EVENT_CONTACT"
        targetId={event.id}
        onClose={() => setContactVerifyModalOpen(false)}
      />
    </>
  );
}
