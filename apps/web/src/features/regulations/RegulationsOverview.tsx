import { getSfvAllowedBirthYears } from '@pitcheetah/shared/domain/sfv';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import type { PublicEventSnapshotDto } from '../../api/types';
import {
  formatEntryFeeChf,
  formatTournamentLabel,
} from '../../components/domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import {
  Card,
  CardBody,
  CardHeader,
  Stack,
  Table,
  Text,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import styles from './RegulationsList.module.css';

type EventSnapshot = PublicEventSnapshotDto;
type Tournament = EventSnapshot['tournaments'][number];
type RuleRow = { id: string; label: string; value: string };

export function RegulationsOverview({ event }: { event: EventSnapshot }) {
  const { t } = useI18n();
  const overviewColumns: TableColumn<Tournament>[] = [
    {
      key: 'name',
      header: t.fields.tournamentOrCategory,
      render: (tour) => {
        const years = getSfvAllowedBirthYears(
          tour.sfvCategory,
          tour.date || event.startDate,
        );
        return (
          <Stack gap={1}>
            <Text as="span" weight="bold">
              {formatTournamentLabel(tour, t)}
            </Text>
            <Text as="span" size="xs" tone="muted">
              {t.organizer.wizard.birthYearShortPrefix} {years.allowedSummary}
            </Text>
          </Stack>
        );
      },
    },
    {
      key: 'date',
      header: t.regulations.overviewHeaders.dateStart,
      render: (tour) => (
        <Text as="span" tabular>
          {isTournamentScheduled(tour)
            ? `${tour.date} · ${tour.startTime}`
            : t.organizer.wizard.startTimeOpenBadge}
        </Text>
      ),
    },
    {
      key: 'format',
      header: t.regulations.overviewHeaders.format,
      render: (tour) => (
        <Stack gap={1}>
          <Text as="span">
            {tour.fieldCount} {t.fields.field} ·{' '}
            {tour.playersOnPitch === 'SFV'
              ? t.regulations.sfvFormatDesc
              : tour.playersOnPitch}
          </Text>
          <Text as="span" size="xs" tone="muted">
            {t.common.maxSquad}: {tour.maxSquadSize} ·{' '}
            {tour.withReferee ? t.fields.withReferee : t.fields.withoutReferee}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'playTime',
      header: t.fields.playTime,
      render: (tour) => (
        <Text as="span" tabular>
          {tour.playTimeMinutes} {t.common.minPlay} / {tour.pauseMinutes}{' '}
          {t.common.minPause}
        </Text>
      ),
    },
    {
      key: 'fee',
      header: t.regulations.overviewHeaders.entryFee,
      numeric: true,
      render: (tour) => formatEntryFeeChf(tour.entryFeeChf) ?? '—',
    },
  ];

  const ruleColumns: TableColumn<RuleRow>[] = [
    {
      key: 'label',
      header: '',
      render: (row) => (
        <Text as="span" weight="semibold">
          {row.label}
        </Text>
      ),
    },
    {
      key: 'value',
      header: '',
      render: (row) => (
        <span className={styles.explanation}>
          <Text as="span">{row.value}</Text>
        </span>
      ),
    },
  ];

  const cancellationText = [
    t.trainerPortal.cancelPolicy,
    event.regulations.cancellationAddendum?.trim(),
  ]
    .filter(Boolean)
    .join('\n');

  const rules: RuleRow[] = [
    ...event.regulations.entries.map((entry) => ({
      id: entry.id,
      label: entry.title,
      value: entry.explanation,
    })),
    {
      id: 'platform_cancellation',
      label: t.regulations.cancellationLabel,
      value: cancellationText,
    },
  ];

  return (
    <>
      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.regulations.sectionOverview}
          </Text>
        </CardHeader>
        <CardBody compact>
          <Table
            compact
            columns={overviewColumns}
            rows={event.tournaments}
            rowKey={(tour) => tour.id}
          />
        </CardBody>
      </Card>
      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.regulations.sectionEventRules}
          </Text>
        </CardHeader>
        <CardBody compact>
          <div className={styles.ruleTable}>
            <Table
              compact
              columns={ruleColumns}
              rows={rules}
              rowKey={(row) => row.id}
            />
          </div>
        </CardBody>
      </Card>
    </>
  );
}
