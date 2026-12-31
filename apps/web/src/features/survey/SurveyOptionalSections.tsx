import { useState } from 'react';
import type { SurveyReturnIntent } from '@pitcheetah/shared';
import { useI18n } from '../../i18n/I18nContext';
import { Card, CardBody, Input, Stack, Text } from '../../components/ui';
import styles from './SurveyQuestionnaireForm.module.css';

const RETURN_OPTIONS: SurveyReturnIntent[] = ['YES', 'MAYBE', 'NO'];

export function SurveyReturnIntentField({
  value,
  onChange,
}: {
  value: SurveyReturnIntent | undefined;
  onChange: (next: SurveyReturnIntent | undefined) => void;
}) {
  const { t } = useI18n();
  return (
    <Card>
      <CardBody>
        <Stack gap={3}>
          <Text size="sm" weight="semibold">
            {t.survey.questions.returnNextYear}
          </Text>
          {/* Native button radiogroup for 3-column mobile touch selection */}
          <div
            className={styles.returnGrid}
            role="radiogroup"
            aria-label={t.survey.questions.returnNextYear}
          >
            {RETURN_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={value === opt}
                className={`${styles.returnOption} ${
                  value === opt ? styles.returnOptionActive : ''
                }`}
                onClick={() => onChange(value === opt ? undefined : opt)}
              >
                {t.survey.returnIntent[opt]}
              </button>
            ))}
          </div>
        </Stack>
      </CardBody>
    </Card>
  );
}

export function SurveyFollowUpSection({
  name,
  email,
  onNameChange,
  onEmailChange,
}: {
  name: string;
  email: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.followUpBox}>
      <Stack gap={3}>
        <button
          type="button"
          className={styles.followUpToggleBtn}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>{t.survey.respondent.followUpToggle}</span>
          <span>{open ? '−' : '+'}</span>
        </button>
        {open && (
          <Stack gap={3}>
            <Text size="xs" tone="muted">
              {t.survey.respondent.followUpHint}
            </Text>
            <Input
              label={t.survey.respondent.followUpNameLabel}
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              maxLength={120}
            />
            <Input
              type="email"
              label={t.survey.respondent.followUpEmailLabel}
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              maxLength={160}
            />
          </Stack>
        )}
      </Stack>
    </div>
  );
}
