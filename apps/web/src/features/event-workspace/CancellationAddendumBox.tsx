import { useState } from 'react';
import { FIELD_MAX_LENGTH } from '@pitcheetah/shared/domain/validation';
import { useI18n } from '../../i18n/I18nContext';
import { Button, Inline, Stack, Text, Textarea } from '../../components/ui';
import { isValidAddendum } from './regulationsModel';
import styles from './RegulationsTab.module.css';

interface CancellationAddendumBoxProps {
  addendum: string;
  disabled: boolean;
  onSave: (nextAddendum: string, onSuccess: () => void) => void;
}

export function CancellationAddendumBox({
  addendum,
  disabled,
  onSave,
}: CancellationAddendumBoxProps) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(addendum);

  const isDirty = draft.trim() !== addendum.trim();
  const isValid = isValidAddendum(draft);

  const openEditor = () => {
    setDraft(addendum);
    setEditing(true);
  };

  const handleSave = () => {
    if (!isDirty || !isValid) return;
    onSave(draft, () => setEditing(false));
  };

  return (
    <div className={styles.pinnedBox}>
      <Stack gap={3}>
        <div className={styles.ruleHeader}>
          <Text as="h3" size="sm" weight="bold">
            {re.pinnedCancellationHeading}
          </Text>
          {!editing && (
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={openEditor}
            >
              {re.editOverrideBtn}
            </Button>
          )}
        </div>
        <Text size="sm">{t.trainerPortal.cancelPolicy}</Text>

        {!editing ? (
          <div className={styles.addendumPreview}>
            {addendum.trim() ? (
              <Stack gap={1}>
                <Text size="xs" weight="semibold" tone="muted">
                  {re.cancellationAddendumLabel}
                </Text>
                <Text size="sm">{addendum}</Text>
              </Stack>
            ) : (
              <Text size="xs" tone="subtle">
                {re.cancellationAddendumEmpty}
              </Text>
            )}
          </div>
        ) : (
          <Stack gap={3}>
            <Textarea
              label={re.cancellationAddendumLabel}
              placeholder={re.cancellationAddendumPlaceholder}
              maxLength={FIELD_MAX_LENGTH.regulationText}
              disabled={disabled}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <Inline gap={2} wrap>
              <Button
                variant="primary"
                size="sm"
                disabled={disabled || !isDirty || !isValid}
                onClick={handleSave}
              >
                {re.saveRuleBtn}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => setEditing(false)}
              >
                {t.actions.cancel}
              </Button>
            </Inline>
          </Stack>
        )}
      </Stack>
    </div>
  );
}
