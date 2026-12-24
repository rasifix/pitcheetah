import { useI18n } from '../../i18n/I18nContext';
import { useState } from 'react';
import { useCurrentUser, useRequestEmailVerification } from '../../api/queries';
import { Alert, Button, Container, Inline } from '../ui';
import { VerifyEmailModal } from '../../features/auth/VerifyEmailModal';
import styles from './EmailVerificationBanner.module.css';

export function EmailVerificationBanner() {
  const { t } = useI18n();
  const { data: user } = useCurrentUser();
  const resend = useRequestEmailVerification();
  const [sent, setSent] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  if (!user || user.emailVerified) {
    return null;
  }

  const handleResend = () => {
    setSent(false);
    resend.mutate(
      { purpose: 'ACCOUNT' },
      {
        onSuccess: () => setSent(true),
      },
    );
  };

  return (
    <div className={styles.wrap} data-no-print="true">
      <Container>
        {resend.error && <Alert tone="danger">{t.common.actionFailed}</Alert>}
        <Alert tone="warning" title="E-Mail-Adresse noch nicht bestätigt">
          <Inline justify="between" align="center" wrap gap={3}>
            <span>
              Bitte bestätige deine E-Mail-Adresse ({user.email}) über den Link
              oder Code in deinem Postfach, bevor du Anlässe erstellst oder Teams
              anmeldest.
              {sent && ' Bestätigungs-E-Mail wurde erneut versendet.'}
            </span>
            <Inline gap={2} wrap>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setModalOpen(true)}
              >
                Code eingeben
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={resend.isPending}
                onClick={handleResend}
              >
                {resend.isPending
                  ? 'Wird gesendet…'
                  : 'Bestätigungs-E-Mail erneut senden'}
              </Button>
            </Inline>
          </Inline>
        </Alert>
      </Container>

      <VerifyEmailModal
        open={modalOpen}
        email={user.email}
        purpose="ACCOUNT"
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
