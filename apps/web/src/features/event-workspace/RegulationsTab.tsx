import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { EventRegulations } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useUpdateEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Inline,
  Input,
  Stack,
  Text,
  Textarea,
  useToast,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import { CancellationAddendumBox } from './CancellationAddendumBox';
import { EventRuleRow } from './EventRuleRow';
import {
  cleanRegulations,
  createCustomEventEntry,
  isValidEventRuleEntry,
} from './regulationsModel';
import styles from './RegulationsTab.module.css';

export function RegulationsTab({
  event,
  active,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const re = t.organizer.rulesEditor;
  const updateEvent = useUpdateEvent(event.id);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newExplanation, setNewExplanation] = useState('');

  if (!active) return null;

  const entries = event.regulations.entries ?? [];
  const addendum = event.regulations.cancellationAddendum ?? '';

  const persistRegulations = (
    nextRegs: EventRegulations,
    onSuccess?: () => void,
  ) => {
    updateEvent.mutate(
      { regulations: cleanRegulations(nextRegs) },
      {
        onSuccess: () => {
          notifySuccess(t.common.changesSaved);
          onSuccess?.();
        },
      },
    );
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= entries.length) return;
    const next = [...entries];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    persistRegulations({ ...event.regulations, entries: next });
  };

  const handleAddRule = () => {
    if (!isValidEventRuleEntry(newTitle, newExplanation)) return;
    persistRegulations(
      {
        ...event.regulations,
        entries: [...entries, createCustomEventEntry(newTitle, newExplanation)],
      },
      () => {
        setAdding(false);
        setNewTitle('');
        setNewExplanation('');
      },
    );
  };

  const startAdding = () => {
    setNewTitle('');
    setNewExplanation('');
    setAdding(true);
  };

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.organizer.wsTabRegulations}
        </Text>
        {event.published && (
          <Link to={`/events/${event.id}/regulations`}>
            <Button variant="secondary" size="sm">
              {t.common.viewRegulations}
            </Button>
          </Link>
        )}
      </CardHeader>
      <CardBody>
        <Stack gap={5}>
          {updateEvent.isError && (
            <Alert tone="danger">
              {updateEvent.error instanceof HttpApiError
                ? updateEvent.error.message
                : t.common.actionFailed}
            </Alert>
          )}

          <CancellationAddendumBox
            addendum={addendum}
            disabled={updateEvent.isPending}
            onSave={(nextAddendum, onSuccess) =>
              persistRegulations(
                { ...event.regulations, cancellationAddendum: nextAddendum },
                onSuccess,
              )
            }
          />

          <Stack gap={3}>
            <Inline justify="between" wrap gap={2}>
              <Stack gap={1}>
                <Text as="h3" size="base" weight="bold">
                  {re.eventRulesHeading}
                </Text>
                <Text size="sm" tone="muted">
                  {re.eventRulesSubtitle}
                </Text>
              </Stack>
              {!adding && (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={updateEvent.isPending}
                  onClick={startAdding}
                >
                  {re.addEventRuleBtn}
                </Button>
              )}
            </Inline>

            {entries.length === 0 && !adding ? (
              <EmptyState title={re.eventRulesEmpty} />
            ) : (
              <Stack gap={2}>
                {entries.map((entry, idx) => (
                  <EventRuleRow
                    key={entry.id}
                    entry={entry}
                    position={{
                      isFirst: idx === 0,
                      isLast: idx === entries.length - 1,
                    }}
                    disabled={updateEvent.isPending}
                    onSave={(patch, onSuccess) =>
                      persistRegulations(
                        {
                          ...event.regulations,
                          entries: entries.map((item, i) =>
                            i === idx ? { ...item, ...patch } : item,
                          ),
                        },
                        onSuccess,
                      )
                    }
                    actions={{
                      onToggleEnabled: () =>
                        persistRegulations({
                          ...event.regulations,
                          entries: entries.map((item, i) =>
                            i === idx
                              ? { ...item, enabled: !item.enabled }
                              : item,
                          ),
                        }),
                      onMove: (delta) => handleMove(idx, delta),
                      onDelete: () =>
                        persistRegulations({
                          ...event.regulations,
                          entries: entries.filter((_, i) => i !== idx),
                        }),
                    }}
                  />
                ))}
              </Stack>
            )}

            {adding && (
              <div className={`${styles.ruleRow} ${styles.ruleCustom}`}>
                <Stack gap={3}>
                  <Text size="xs" tone="subtle">
                    {re.customTranslationHint}
                  </Text>
                  <Input
                    label={re.ruleTitleLabel}
                    placeholder={re.ruleTitlePlaceholder}
                    maxLength={140}
                    disabled={updateEvent.isPending}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <Textarea
                    label={re.ruleExplanationLabel}
                    placeholder={re.ruleExplanationPlaceholder}
                    maxLength={4000}
                    disabled={updateEvent.isPending}
                    value={newExplanation}
                    onChange={(e) => setNewExplanation(e.target.value)}
                  />
                  <Inline gap={2} wrap>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={
                        updateEvent.isPending ||
                        !isValidEventRuleEntry(newTitle, newExplanation)
                      }
                      onClick={handleAddRule}
                    >
                      {re.saveRuleBtn}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={updateEvent.isPending}
                      onClick={() => setAdding(false)}
                    >
                      {t.actions.cancel}
                    </Button>
                  </Inline>
                </Stack>
              </div>
            )}
          </Stack>
        </Stack>
      </CardBody>
    </Card>
  );
}
