import { useState } from 'react';
import type { EventRuleEntry } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Inline,
  Input,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import { isValidEventRuleEntry } from './regulationsModel';
import styles from './RegulationsTab.module.css';

interface EventRuleRowProps {
  entry: EventRuleEntry;
  position: { isFirst: boolean; isLast: boolean };
  disabled: boolean;
  onSave: (
    patch: { title: string; explanation: string },
    onSuccess: () => void,
  ) => void;
  actions: {
    onToggleEnabled: () => void;
    onMove: (delta: -1 | 1) => void;
    onDelete: () => void;
  };
}

export function EventRuleRow({
  entry,
  position,
  disabled,
  onSave,
  actions,
}: EventRuleRowProps) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(entry.title);
  const [explanation, setExplanation] = useState(entry.explanation);

  const isDirty =
    title.trim() !== entry.title.trim() ||
    explanation.trim() !== entry.explanation.trim();
  const isValid = isValidEventRuleEntry(title, explanation);

  const openEditor = () => {
    setTitle(entry.title);
    setExplanation(entry.explanation);
    setEditing(true);
  };

  const handleSave = () => {
    if (!isDirty || !isValid) return;
    onSave(
      { title: title.trim(), explanation: explanation.trim() },
      () => setEditing(false),
    );
  };

  const rowClass = !entry.enabled
    ? `${styles.ruleRow} ${styles.ruleExcluded}`
    : entry.templateKey
      ? styles.ruleRow
      : `${styles.ruleRow} ${styles.ruleCustom}`;

  const badgeTone =
    !entry.enabled || entry.templateKey ? 'neutral' : 'primary';
  const badgeLabel = !entry.enabled
    ? re.provenanceExcluded
    : entry.templateKey
      ? re.provenanceTemplate
      : re.provenanceCustom;

  return (
    <div
      className={rowClass}
      data-provenance={
        !entry.enabled
          ? 'EXCLUDED'
          : entry.templateKey
            ? 'TEMPLATE'
            : 'CUSTOM'
      }
    >
      <Stack gap={2}>
        <div className={styles.ruleHeader}>
          <Inline gap={2} wrap>
            <Text as="span" weight="bold">
              {entry.title}
            </Text>
            <Badge tone={badgeTone}>{badgeLabel}</Badge>
          </Inline>
          {!editing && (
            <Inline gap={1} wrap>
              <Button
                variant="ghost"
                size="sm"
                aria-label={re.moveUpAria}
                disabled={disabled || position.isFirst}
                onClick={() => actions.onMove(-1)}
              >
                ↑
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={re.moveDownAria}
                disabled={disabled || position.isLast}
                onClick={() => actions.onMove(1)}
              >
                ↓
              </Button>
              {!entry.enabled ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  onClick={actions.onToggleEnabled}
                >
                  {re.restoreRuleBtn}
                </Button>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={disabled}
                    onClick={openEditor}
                  >
                    {re.editOverrideBtn}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={actions.onToggleEnabled}
                  >
                    {re.excludeRuleBtn}
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={actions.onDelete}
              >
                {t.actions.remove}
              </Button>
            </Inline>
          )}
        </div>

        {!editing ? (
          <div className={styles.explanation}>
            <Text size="sm" tone="muted">
              {entry.explanation}
            </Text>
          </div>
        ) : (
          <Stack gap={3}>
            <Text size="xs" tone="subtle">
              {re.customTranslationHint}
            </Text>
            <Input
              label={re.ruleTitleLabel}
              placeholder={re.ruleTitlePlaceholder}
              maxLength={140}
              disabled={disabled}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              label={re.ruleExplanationLabel}
              placeholder={re.ruleExplanationPlaceholder}
              maxLength={4000}
              disabled={disabled}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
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
