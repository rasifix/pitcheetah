import { useState } from 'react';
import {
  evaluatePasswordStrength,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '@pitcheetah/shared/domain/password';
import type { PasswordContext } from '@pitcheetah/shared/domain/password';
import { useI18n } from '../../i18n/I18nContext';
import { Button, Inline, Input, Stack, Text } from '../../components/ui';
import styles from './PasswordFields.module.css';

export interface PasswordFieldsProps {
  password: string;
  onPasswordChange: (value: string) => void;
  context?: PasswordContext;
  label?: string;
}

export function PasswordFields({
  password,
  onPasswordChange,
  context,
  label,
}: PasswordFieldsProps) {
  const { t, s2 } = useI18n();
  const a = t.auth;
  const [visible, setVisible] = useState(false);
  const evaluation = evaluatePasswordStrength(password, context);

  const strengthText =
    evaluation.level === 'empty' ? null : a.passwordStrength[evaluation.level];
  const firstIssue = password.length > 0 ? evaluation.issues[0] : undefined;
  const issueText =
    firstIssue === 'too_short'
      ? a.passwordRemaining.replace('{count}', String(evaluation.remainingChars))
      : firstIssue
        ? a.passwordIssues[firstIssue]
        : null;

  const toneClass =
    evaluation.score >= 4
      ? styles.toneStrong
      : evaluation.score >= 2
        ? styles.toneFair
        : styles.toneWeak;

  return (
    <Stack gap={2}>
      <Input
        label={label ?? `${s2.organizer.passwordLabel} (${a.passwordMinHint})`}
        type={visible ? 'text' : 'password'}
        autoComplete="new-password"
        autoCapitalize="none"
        spellCheck={false}
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={MAX_PASSWORD_LENGTH}
        required
      />

      <Inline justify="between" align="center" wrap gap={2}>
        <Text size="xs" tone="muted">
          {a.passwordHelp}
        </Text>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? a.hidePassword : a.showPassword}
        </Button>
      </Inline>

      <div
        className={styles.panel}
        data-testid="password-complexity"
        aria-live="polite"
      >
        <div className={styles.header}>
          <span className={styles.label}>{a.passwordStrengthLabel}</span>
          {strengthText && (
            <span
              className={`${styles.strengthText} ${toneClass}`}
              data-testid="password-strength-label"
            >
              {strengthText}
            </span>
          )}
        </div>

        <div className={styles.meter} aria-hidden="true">
          {[1, 2, 3, 4, 5].map((index) => (
            <span
              key={index}
              className={`${styles.segment} ${index <= evaluation.score ? `${styles.segmentOn} ${toneClass}` : ''}`}
            />
          ))}
        </div>

        {issueText ? (
          <span className={styles.issue} data-testid="password-issue">
            {issueText}
          </span>
        ) : (
          <span className={styles.tip}>{a.passwordTip}</span>
        )}
      </div>
    </Stack>
  );
}
