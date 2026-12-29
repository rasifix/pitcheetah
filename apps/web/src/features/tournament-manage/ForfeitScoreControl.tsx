import { useState } from 'react';
import type { ForfeitScore } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Badge, Button, Inline, Input, Stack, Text } from '../../components/ui';

interface ForfeitScoreControlProps {
  forfeitScore: ForfeitScore;
  defaultForfeitScore?: ForfeitScore;
  overridden: boolean;
  disabled: boolean;
  onSave: (score: ForfeitScore) => void;
}

export function ForfeitScoreControl({
  forfeitScore,
  defaultForfeitScore,
  overridden,
  disabled,
  onSave,
}: ForfeitScoreControlProps) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [editing, setEditing] = useState(false);
  const [winnerDraft, setWinnerDraft] = useState(String(forfeitScore.winner));

  const parsedWinner = Number.parseInt(winnerDraft, 10);
  const isValid =
    winnerDraft.trim() !== '' &&
    Number.isInteger(parsedWinner) &&
    String(parsedWinner) === winnerDraft.trim() &&
    parsedWinner >= 1 &&
    parsedWinner <= 20;
  const isDirty = isValid && parsedWinner !== forfeitScore.winner;

  const openEditor = () => {
    setWinnerDraft(String(forfeitScore.winner));
    setEditing(true);
  };

  const handleSave = () => {
    if (!isValid || !isDirty) return;
    onSave({ winner: parsedWinner, loser: 0 });
    setEditing(false);
  };

  if (!editing) {
    return (
      <Stack gap={1}>
        <Text size="xs" weight="semibold" tone="muted">
          {re.forfeitScoreTitle}
        </Text>
        <Inline gap={2} wrap align="center">
          <Text size="base" weight="bold" tabular>
            {forfeitScore.winner}:{forfeitScore.loser}
          </Text>
          <Badge tone={overridden ? 'warning' : 'neutral'}>
            {overridden ? re.provenanceOverridden : re.provenanceTemplate}
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={openEditor}
          >
            {re.editOverrideBtn}
          </Button>
          {overridden && defaultForfeitScore && (
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => onSave({ ...defaultForfeitScore })}
            >
              {re.forfeitResetBtn
                .replace('{winner}', String(defaultForfeitScore.winner))
                .replace('{loser}', String(defaultForfeitScore.loser))}
            </Button>
          )}
        </Inline>
      </Stack>
    );
  }

  return (
    <Stack gap={2}>
      <Input
        label={re.forfeitScoreLabel}
        type="number"
        min={1}
        max={20}
        disabled={disabled}
        value={winnerDraft}
        onChange={(e) => setWinnerDraft(e.target.value)}
      />
      <Inline gap={2} wrap>
        <Button
          variant="primary"
          size="sm"
          disabled={disabled || !isValid || !isDirty}
          onClick={handleSave}
        >
          {re.saveRuleBtn}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
          {t.actions.cancel}
        </Button>
      </Inline>
    </Stack>
  );
}
