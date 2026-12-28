import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FIELD_MAX_LENGTH,
  hasNoControlOrEmoji,
} from '@pitcheetah/shared/domain/validation';
import type {
  EventRegulations,
  EventRuleEntry,
} from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import { useUpdateEvent } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  EmptyState,
  Inline,
  Input,
  Stack,
  Text,
  Textarea,
} from '../../components/ui';
import type { OrganizerEventDetailDto } from '../../api/types';
import styles from './RegulationsTab.module.css';

function createCustomEventEntry(): EventRuleEntry {
  return {
    id: `evt_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    explanation: '',
    enabled: true,
  };
}

export function RegulationsTab({
  event,
  active,
}: {
  event: OrganizerEventDetailDto;
  active: boolean;
}) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const updateEvent = useUpdateEvent(event.id);
  const [regsDraft, setRegsDraft] = useState<EventRegulations | null>(null);
  const [regsSaved, setRegsSaved] = useState(false);

  if (!active) return null;

  const effectiveRegs: EventRegulations = regsDraft ?? event.regulations;
  const entries = effectiveRegs.entries ?? [];

  const updateDraft = (updater: (prev: EventRegulations) => EventRegulations) => {
    setRegsDraft((prev) => updater(prev ?? event.regulations));
    setRegsSaved(false);
  };

  const updateEntry = (
    index: number,
    patch: Partial<EventRuleEntry>,
  ) => {
    updateDraft((prev) => ({
      ...prev,
      entries: prev.entries.map((entry, idx) =>
        idx === index ? { ...entry, ...patch } : entry,
      ),
    }));
  };

  const moveEntry = (index: number, delta: -1 | 1) => {
    updateDraft((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.entries.length) return prev;
      const next = [...prev.entries];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, entries: next };
    });
  };

  const deleteEntry = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      entries: prev.entries.filter((_, idx) => idx !== index),
    }));
  };

  const addEntry = () => {
    updateDraft((prev) => ({
      ...prev,
      entries: [...prev.entries, createCustomEventEntry()],
    }));
  };

  const addendum = effectiveRegs.cancellationAddendum ?? '';
  const regsValid =
    hasNoControlOrEmoji(addendum, FIELD_MAX_LENGTH.regulationText) &&
    entries.every(
      (entry) =>
        entry.title.trim().length > 0 &&
        entry.explanation.trim().length > 0 &&
        hasNoControlOrEmoji(entry.title, 140) &&
        hasNoControlOrEmoji(entry.explanation, 4000),
    );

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

          <div className={styles.pinnedBox}>
            <Stack gap={3}>
              <Text as="h3" size="sm" weight="bold">
                {re.pinnedCancellationHeading}
              </Text>
              <Text size="sm">{t.trainerPortal.cancelPolicy}</Text>
              <Textarea
                label={re.cancellationAddendumLabel}
                placeholder={re.cancellationAddendumPlaceholder}
                maxLength={FIELD_MAX_LENGTH.regulationText}
                value={addendum}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    cancellationAddendum: e.target.value,
                  }))
                }
              />
            </Stack>
          </div>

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
              <Button variant="secondary" size="sm" onClick={addEntry}>
                {re.addEventRuleBtn}
              </Button>
            </Inline>

            <Text size="xs" tone="subtle">
              {re.customTranslationHint}
            </Text>

            {entries.length === 0 ? (
              <EmptyState title={re.eventRulesEmpty} />
            ) : (
              <Stack gap={3}>
                {entries.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`${styles.entryCard} ${!entry.enabled ? styles.entryDisabled : ''}`}
                  >
                    <Stack gap={3}>
                      <div className={styles.entryHeader}>
                        <Inline gap={2} wrap>
                          <Checkbox
                            label={re.ruleEnabledLabel}
                            checked={entry.enabled}
                            onChange={(e) =>
                              updateEntry(idx, { enabled: e.target.checked })
                            }
                          />
                          <Badge tone={entry.templateKey ? 'neutral' : 'primary'}>
                            {entry.templateKey
                              ? re.provenanceTemplate
                              : re.provenanceCustom}
                          </Badge>
                        </Inline>
                        <Inline gap={1}>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={re.moveUpAria}
                            disabled={idx === 0}
                            onClick={() => moveEntry(idx, -1)}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={re.moveDownAria}
                            disabled={idx === entries.length - 1}
                            onClick={() => moveEntry(idx, 1)}
                          >
                            ↓
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteEntry(idx)}
                          >
                            {t.actions.remove}
                          </Button>
                        </Inline>
                      </div>

                      <Input
                        label={re.ruleTitleLabel}
                        placeholder={re.ruleTitlePlaceholder}
                        maxLength={140}
                        value={entry.title}
                        onChange={(e) =>
                          updateEntry(idx, { title: e.target.value })
                        }
                      />
                      <Textarea
                        label={re.ruleExplanationLabel}
                        placeholder={re.ruleExplanationPlaceholder}
                        maxLength={4000}
                        value={entry.explanation}
                        onChange={(e) =>
                          updateEntry(idx, { explanation: e.target.value })
                        }
                      />
                    </Stack>
                  </div>
                ))}
              </Stack>
            )}
          </Stack>
        </Stack>
      </CardBody>
      <CardFooter>
        <Inline justify="between">
          {regsSaved ? (
            <Badge tone="success">{t.common.saved}</Badge>
          ) : (
            <span />
          )}
          <Button
            variant="primary"
            loading={updateEvent.isPending}
            disabled={!regsValid}
            onClick={() => {
              setRegsSaved(false);
              const cleaned: EventRegulations = {
                ...(addendum.trim()
                  ? { cancellationAddendum: addendum.trim() }
                  : {}),
                entries: entries.map((entry) => ({
                  ...entry,
                  title: entry.title.trim(),
                  explanation: entry.explanation.trim(),
                })),
              };
              updateEvent.mutate(
                { regulations: cleaned },
                {
                  onSuccess: () => {
                    setRegsDraft(null);
                    setRegsSaved(true);
                  },
                },
              );
            }}
          >
            {t.organizer.saveEventRegs}
          </Button>
        </Inline>
      </CardFooter>
    </Card>
  );
}
