import { useState } from 'react';
import type {
  ResolvedTournamentRule,
  TournamentRuleOverride,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Badge,
  Button,
  Inline,
  Input,
  Select,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import styles from './TournamentRulesCard.module.css';

interface TemplateRuleRowProps {
  rule: ResolvedTournamentRule;
  disabled: boolean;
  onSaveOverride: (override: TournamentRuleOverride) => void;
  onResetOverride: (ruleKey: string) => void;
}

export function TemplateRuleRow({
  rule,
  disabled,
  onSaveOverride,
  onResetOverride,
}: TemplateRuleRowProps) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [editing, setEditing] = useState(false);
  const [optionId, setOptionId] = useState(rule.selectedOptionId ?? '');
  const [title, setTitle] = useState(rule.title);
  const [summary, setSummary] = useState(rule.summary ?? '');
  const [explanation, setExplanation] = useState(rule.explanation);

  const ruleKey = rule.ruleKey ?? '';
  const baseline = rule.templateBaseline;
  const isDirty =
    optionId !== (rule.selectedOptionId ?? '') ||
    title.trim() !== rule.title ||
    summary.trim() !== (rule.summary ?? '') ||
    explanation.trim() !== rule.explanation;

  const openEditor = () => {
    setOptionId(rule.selectedOptionId ?? '');
    setTitle(rule.title);
    setSummary(rule.summary ?? '');
    setExplanation(rule.explanation);
    setEditing(true);
  };

  const handleOptionChange = (nextOptionId: string) => {
    setOptionId(nextOptionId);
    const matched = rule.options?.find((opt) => opt.id === nextOptionId);
    if (matched) {
      setSummary(matched.summary);
      setExplanation(matched.explanation);
    }
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedExplanation = explanation.trim();
    if (!trimmedTitle || !trimmedExplanation) return;

    const matchedOpt = optionId
      ? rule.options?.find((opt) => opt.id === optionId)
      : undefined;

    const sameAsBaseline =
      baseline &&
      !baseline.excluded &&
      trimmedTitle === baseline.title &&
      trimmedSummary === baseline.summary &&
      trimmedExplanation === baseline.explanation &&
      (!optionId || optionId === baseline.optionId);

    if (sameAsBaseline) {
      onResetOverride(ruleKey);
      setEditing(false);
      return;
    }

    const override: TournamentRuleOverride = {
      ruleKey,
      ...(baseline?.excluded ? { excluded: false } : {}),
      ...(optionId ? { optionId } : {}),
      ...(baseline && trimmedTitle !== baseline.title
        ? { title: trimmedTitle }
        : {}),
      ...((!matchedOpt || trimmedSummary !== matchedOpt.summary) &&
      trimmedSummary
        ? { summary: trimmedSummary }
        : {}),
      ...(!matchedOpt || trimmedExplanation !== matchedOpt.explanation
        ? { explanation: trimmedExplanation }
        : {}),
    };
    onSaveOverride(override);
    setEditing(false);
  };

  const rowClass =
    rule.provenance === 'OVERRIDDEN'
      ? `${styles.ruleRow} ${styles.ruleOverridden}`
      : rule.provenance === 'EXCLUDED'
        ? `${styles.ruleRow} ${styles.ruleExcluded}`
        : styles.ruleRow;

  const badgeTone =
    rule.provenance === 'OVERRIDDEN' ? 'warning' : 'neutral';
  const badgeLabel =
    rule.provenance === 'OVERRIDDEN'
      ? re.provenanceOverridden
      : rule.provenance === 'EXCLUDED'
        ? re.provenanceExcluded
        : re.provenanceTemplate;

  return (
    <div className={rowClass} data-provenance={rule.provenance}>
      <Stack gap={2}>
        <div className={styles.ruleHeader}>
          <Inline gap={2} wrap>
            <Text as="span" weight="bold">
              {rule.title}
            </Text>
            <Badge tone={badgeTone}>{badgeLabel}</Badge>
          </Inline>
          {!editing && (
            <Inline gap={1} wrap>
              {rule.provenance === 'EXCLUDED' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  onClick={() =>
                    baseline?.excluded
                      ? onSaveOverride({ ruleKey, excluded: false })
                      : onResetOverride(ruleKey)
                  }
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
                  {rule.provenance === 'OVERRIDDEN' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      onClick={() => onResetOverride(ruleKey)}
                    >
                      {re.resetToTemplateBtn}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() =>
                      baseline?.excluded
                        ? onResetOverride(ruleKey)
                        : onSaveOverride({ ruleKey, excluded: true })
                    }
                  >
                    {re.excludeRuleBtn}
                  </Button>
                </>
              )}
            </Inline>
          )}
        </div>

        {!editing ? (
          <Stack gap={1}>
            {rule.summary && (
              <Text size="sm" weight="medium">
                {rule.summary}
              </Text>
            )}
            <div className={styles.explanation}>
              <Text size="sm" tone="muted">
                {rule.explanation}
              </Text>
            </div>
            {rule.provenance === 'OVERRIDDEN' && baseline && (
              <div className={styles.baselinePreview}>
                <Text size="xs" tone="subtle">
                  {re.templateDefaultPreviewLabel} {baseline.summary}
                </Text>
              </div>
            )}
          </Stack>
        ) : (
          <Stack gap={3}>
            {rule.options && rule.options.length > 0 && (
              <Select
                label={re.optionSelectLabel}
                value={optionId}
                disabled={disabled}
                onChange={(e) => handleOptionChange(e.target.value)}
              >
                {rule.options.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.summary}
                  </option>
                ))}
              </Select>
            )}
            <Text size="xs" tone="subtle">
              {re.customOptionHint} {re.customTranslationHint}
            </Text>
            <Input
              label={re.ruleTitleLabel}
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
                  disabled || !isDirty || !title.trim() || !explanation.trim()
                }
                onClick={handleSave}
              >
                {re.saveRuleBtn}
              </Button>
              <Button
                variant="ghost"
                size="sm"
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
