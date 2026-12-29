import { useState } from 'react';
import type { CustomRuleEntry } from '@pitcheetah/shared/domain/types';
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
import styles from './TournamentRulesCard.module.css';

interface CustomTournamentRulesSectionProps {
  customRules: CustomRuleEntry[];
  disabled: boolean;
  onChange: (nextRules: CustomRuleEntry[]) => void;
}

export function CustomTournamentRulesSection({
  customRules,
  disabled,
  onChange,
}: CustomTournamentRulesSectionProps) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [explanation, setExplanation] = useState('');

  const startNew = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setExplanation('');
    setAdding(true);
  };

  const startEdit = (entry: CustomRuleEntry) => {
    setAdding(false);
    setEditingId(entry.id);
    setTitle(entry.title);
    setSummary(entry.summary ?? '');
    setExplanation(entry.explanation);
  };

  const cancelForm = () => {
    setAdding(false);
    setEditingId(null);
  };

  const saveForm = () => {
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedExplanation = explanation.trim();
    if (!trimmedTitle || !trimmedExplanation) return;

    if (editingId) {
      onChange(
        customRules.map((item) =>
          item.id === editingId
            ? {
                id: item.id,
                title: trimmedTitle,
                ...(trimmedSummary ? { summary: trimmedSummary } : {}),
                explanation: trimmedExplanation,
              }
            : item,
        ),
      );
    } else {
      onChange([
        ...customRules,
        {
          id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: trimmedTitle,
          ...(trimmedSummary ? { summary: trimmedSummary } : {}),
          explanation: trimmedExplanation,
        },
      ]);
    }
    cancelForm();
  };

  const moveRule = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= customRules.length) return;
    const next = [...customRules];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const deleteRule = (id: string) => {
    onChange(customRules.filter((item) => item.id !== id));
    if (editingId === id) cancelForm();
  };

  const editingEntry = editingId
    ? customRules.find((item) => item.id === editingId)
    : undefined;
  const isEditDirty = editingEntry
    ? title.trim() !== editingEntry.title ||
      summary.trim() !== (editingEntry.summary ?? '') ||
      explanation.trim() !== editingEntry.explanation
    : true;

  const renderForm = () => (
    <div className={`${styles.ruleRow} ${styles.ruleCustom}`}>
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
        <Input
          label={re.ruleSummaryLabel}
          placeholder={re.ruleSummaryPlaceholder}
          maxLength={240}
          disabled={disabled}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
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
            disabled={
              disabled || !isEditDirty || !title.trim() || !explanation.trim()
            }
            onClick={saveForm}
          >
            {re.saveRuleBtn}
          </Button>
          <Button variant="ghost" size="sm" onClick={cancelForm}>
            {t.actions.cancel}
          </Button>
        </Inline>
      </Stack>
    </div>
  );

  return (
    <div className={styles.sectionDivider}>
      <Stack gap={3}>
        <Inline justify="between" wrap gap={2}>
          <Text as="h3" size="base" weight="bold">
            {re.customRulesHeading}
          </Text>
          {!adding && !editingId && (
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={startNew}
            >
              {re.addCustomRuleBtn}
            </Button>
          )}
        </Inline>

        {customRules.length === 0 && !adding ? (
          <Text size="sm" tone="muted">
            {re.customRulesEmpty}
          </Text>
        ) : (
          <Stack gap={2}>
            {customRules.map((item, idx) =>
              editingId === item.id ? (
                <div key={item.id}>{renderForm()}</div>
              ) : (
                <div
                  key={item.id}
                  className={`${styles.ruleRow} ${styles.ruleCustom}`}
                  data-provenance="CUSTOM"
                >
                  <Stack gap={2}>
                    <div className={styles.ruleHeader}>
                      <Inline gap={2} wrap>
                        <Text as="span" weight="bold">
                          {item.title}
                        </Text>
                        <Badge tone="primary">{re.provenanceCustom}</Badge>
                      </Inline>
                      <Inline gap={1}>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={re.moveUpAria}
                          disabled={disabled || idx === 0}
                          onClick={() => moveRule(idx, -1)}
                        >
                          ↑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={re.moveDownAria}
                          disabled={disabled || idx === customRules.length - 1}
                          onClick={() => moveRule(idx, 1)}
                        >
                          ↓
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={disabled}
                          onClick={() => startEdit(item)}
                        >
                          {re.editOverrideBtn}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={disabled}
                          onClick={() => deleteRule(item.id)}
                        >
                          {t.actions.remove}
                        </Button>
                      </Inline>
                    </div>
                    {item.summary && (
                      <Text size="sm" weight="medium">
                        {item.summary}
                      </Text>
                    )}
                    <div className={styles.explanation}>
                      <Text size="sm" tone="muted">
                        {item.explanation}
                      </Text>
                    </div>
                  </Stack>
                </div>
              ),
            )}
          </Stack>
        )}

        {adding && renderForm()}
      </Stack>
    </div>
  );
}
