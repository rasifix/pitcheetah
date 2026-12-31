import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Inline, Text } from '../../components/ui';
import styles from './SurveyQuestionnaireForm.module.css';

export interface StarRatingInputProps {
  label: string;
  value?: number;
  onChange: (value: number | undefined) => void;
  required?: boolean;
  hint?: string;
}

const STARS = [1, 2, 3, 4, 5] as const;

/**
 * Accessible 1–5 star selector. Uses native radio buttons inside a radiogroup
 * for mobile touch targets (44x44px) and keyboard operation.
 */
export function StarRatingInput({
  label,
  value,
  onChange,
  required = false,
  hint,
}: StarRatingInputProps) {
  const { t } = useI18n();
  const groupAria = t.survey.stars.groupAria.replace('{label}', label);

  return (
    <div className={styles.starField}>
      <div className={styles.starHeader}>
        <Text size="sm" weight="semibold">
          {label}
        </Text>
        <Badge tone={required ? 'primary' : 'neutral'}>
          {required ? t.survey.stars.requiredBadge : t.survey.stars.optionalBadge}
        </Badge>
      </div>
      {hint && (
        <Text size="xs" tone="muted">
          {hint}
        </Text>
      )}
      <div className={styles.starRow} role="radiogroup" aria-label={groupAria}>
        {STARS.map((star) => {
          const active = value !== undefined && star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={t.survey.stars.starAria.replace('{count}', String(star))}
              className={`${styles.starButton} ${active ? styles.starActive : ''}`}
              onClick={() => onChange(star)}
            >
              {active ? '★' : '☆'}
            </button>
          );
        })}
        {!required && value !== undefined && (
          <Inline gap={1}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(undefined)}
            >
              {t.survey.stars.clearBtn}
            </Button>
          </Inline>
        )}
      </div>
    </div>
  );
}
