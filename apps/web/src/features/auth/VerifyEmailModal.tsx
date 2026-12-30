import { readEmailToken } from './EmailLinkBoundary';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { EmailVerificationPurpose } from '@pitcheetah/shared';
import { useI18n } from '../../i18n/I18nContext';
import { HttpApiError } from '../../api/client';
import {
  useConfirmEmailVerification,
  useRequestEmailVerification,
} from '../../api/queries';
import { Alert, Button, Inline, Input, Modal, Stack, Text } from '../../components/ui';

export interface VerifyEmailTarget {
  email: string;
  purpose?: EmailVerificationPurpose;
  targetId?: string;
}

export interface VerifyEmailModalProps {
  open: boolean;
  target: VerifyEmailTarget;
  onClose: () => void;
  onVerified?: () => void;
}

/**
 * Accepts either a raw verification token/code OR a full pasted verification URL
 * (accepting fragments and previously issued query links).
 */
export function extractVerificationToken(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  if (trimmed.includes('token=')) {
    try {
      const parsed = new URL(
        trimmed.startsWith('http') ? trimmed : `https://pitcheetah.local/${trimmed.replace(/^\/+/, '')}`,
      );
      const tokenParam = readEmailToken(parsed);
      if (tokenParam) return tokenParam.trim();
    } catch {
      const match = trimmed.match(/[?#&]token=([^&\s]+)/);
      if (match?.[1]) return decodeURIComponent(match[1]).trim();
    }
  }
  return trimmed;
}

export function VerifyEmailModal({
  open,
  target,
  onClose,
  onVerified,
}: VerifyEmailModalProps) {
  const { email, purpose = 'ACCOUNT', targetId } = target;
  const { t } = useI18n();
  const ev = t.emailVerification;
  const confirm = useConfirmEmailVerification();
  const resend = useRequestEmailVerification();

  const [rawCode, setRawCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (confirm.isPending || resend.isPending) return;
    setError(null);
    const token = extractVerificationToken(rawCode);
    if (!token) {
      setError(ev.codeRequiredError);
      return;
    }

    try {
      await confirm.mutateAsync(token);
      setRawCode('');
      setResent(false);
      onVerified?.();
      onClose();
    } catch (err) {
      setError(
        err instanceof HttpApiError
          ? err.message
          : ev.codeInvalidError,
      );
    }
  };

  const handleResend = () => {
    setResent(false);
    setError(null);
    resend.mutate(
      { purpose, ...(targetId ? { targetId } : {}) },
      {
        onSuccess: () => setResent(true),
        onError: err => setError(err instanceof HttpApiError ? err.message : t.common.actionFailed),
      },
    );
  };

  return (
    <Modal busy={confirm.isPending || resend.isPending}
      open={open}
      title={ev.modalTitle}
      closeLabel={t.actions.close}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" disabled={confirm.isPending || resend.isPending} onClick={onClose}>
            {t.actions.cancel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={confirm.isPending} disabled={resend.isPending || extractVerificationToken(rawCode).length < 16}
            onClick={() => void handleSubmit()}
          >
            {confirm.isPending ? t.common.checking : t.actions.confirm}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Text size="sm" tone="muted">
            {ev.modalIntroBefore}<strong>{email}</strong>{ev.modalIntroAfter}
          </Text>

          {error && <Alert tone="danger">{error}</Alert>}
          {resent && (
            <Alert tone="success">
              {ev.resentToEmail.replace('{email}', email)}
            </Alert>
          )}

          <Input
            label={ev.codeInputLabel}
            value={rawCode}
            onChange={(e) => {
              setRawCode(e.target.value);
              setError(null);
            }}
            placeholder={ev.codeInputPlaceholder}
            autoFocus
            required
          />

          <Inline justify="start">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              loading={resend.isPending}
              disabled={confirm.isPending}
              onClick={handleResend}
            >
              {resend.isPending ? t.common.sending : ev.resendBtn}
            </Button>
          </Inline>
        </Stack>
      </form>
    </Modal>
  );
}
