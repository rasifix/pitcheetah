import { getSfvAllowedBirthYears } from '@pitcheetah/shared/domain/sfv';
import { isTournamentScheduled } from '@pitcheetah/shared/domain/planner';
import type { PublicEventSnapshotDto } from '../../api/types';
import { formatEntryFeeChf } from '../../components/domain/formatHelpers';
import { useI18n } from '../../i18n/I18nContext';
import { Card, CardBody, CardHeader, Stack, Table, Text } from '../../components/ui';
import type { TableColumn } from '../../components/ui';

type EventSnapshot = PublicEventSnapshotDto;
type Tournament = EventSnapshot['tournaments'][number];
type RuleRow = { id: string; label: string; value: string };

export function RegulationsOverview({ event }: { event: EventSnapshot }) {
  const { t, s2 } = useI18n();
  const overviewColumns: TableColumn<Tournament>[] = [
    { key: 'name', header: t.regulations.overviewHeaders.tournament, render: tour => {
      const years = getSfvAllowedBirthYears(tour.sfvCategory, tour.date || event.startDate);
      return <Stack gap={1}><Text as="span" weight="bold">{tour.customName}</Text><Text as="span" size="xs" tone="muted">{t.categories[tour.sfvCategory]} · {s2.organizer.wizard.birthYearShortPrefix} {years.allowedSummary}</Text></Stack>;
    } },
    { key: 'date', header: t.regulations.overviewHeaders.dateStart, render: tour => <Text as="span" tabular>{isTournamentScheduled(tour) ? `${tour.date} · ${tour.startTime}` : s2.organizer.wizard.startTimeOpenBadge}</Text> },
    { key: 'format', header: t.regulations.overviewHeaders.format, render: tour => <Stack gap={1}><Text as="span">{tour.fieldCount} {t.common.field} · {tour.playersOnPitch === 'SFV' ? t.regulations.ruleValues.SFV_FORMAT_DESC : tour.playersOnPitch}</Text><Text as="span" size="xs" tone="muted">{t.common.maxSquad}: {tour.maxSquadSize} · {tour.withReferee ? t.common.withReferee : t.common.withoutReferee}</Text></Stack> },
    { key: 'playTime', header: t.regulations.overviewHeaders.playTime, render: tour => <Text as="span" tabular>{tour.playTimeMinutes} {t.common.minPlay} / {tour.pauseMinutes} {t.common.minPause}</Text> },
    { key: 'fee', header: t.regulations.overviewHeaders.entryFee, numeric: true, render: tour => formatEntryFeeChf(tour.entryFeeChf) ?? '—' },
  ];
  const ruleColumns: TableColumn<RuleRow>[] = [
    { key: 'label', header: '', render: row => <Text as="span" weight="semibold">{row.label}</Text> },
    { key: 'value', header: '', render: row => row.value },
  ];
  const extraTerms = event.regulations.cancellationPolicyText;
  const standard = s2.trainerPortal.cancelPolicy;
  const cancellation = extraTerms === 'Abmeldung bis 14 Tage vor Turnierbeginn kostenlos.'
    ? standard : [standard, extraTerms].filter(Boolean).join(' ');
  const rules: RuleRow[] = [
    { id: 'shin', label: t.regulations.eventRuleLabels.shinGuards, value: event.regulations.shinGuardsMandatory ? t.common.yes : t.common.no },
    { id: 'oneTeam', label: t.regulations.eventRuleLabels.oneTeamPerPlayer, value: event.regulations.oneTeamPerPlayerInCategory ? t.common.yes : t.common.no },
    { id: 'coaches', label: t.regulations.eventRuleLabels.maxCoaches, value: String(event.regulations.maxCoachesOnBench) },
    { id: 'smoke', label: t.regulations.eventRuleLabels.noSmoking, value: event.regulations.noSmokingInVenue ? t.common.yes : t.common.no },
    { id: 'food', label: t.regulations.eventRuleLabels.noFood, value: event.regulations.noFoodInPlayingArea ? t.common.yes : t.common.no },
    { id: 'cancel', label: t.regulations.eventRuleLabels.cancellation, value: cancellation },
    { id: 'liability', label: t.regulations.eventRuleLabels.liability, value: event.regulations.liabilityDisclaimerText },
    { id: 'awards', label: t.regulations.eventRuleLabels.awards, value: event.regulations.awardsPolicyText },
  ];
  return <>
    <Card><CardHeader><Text as="h2" size="base" weight="bold">{t.regulations.sectionOverview}</Text></CardHeader><CardBody compact><Table columns={overviewColumns} rows={event.tournaments} rowKey={tour => tour.id} /></CardBody></Card>
    <Card><CardHeader><Text as="h2" size="base" weight="bold">{t.regulations.sectionEventRules}</Text></CardHeader><CardBody compact><Table columns={ruleColumns} rows={rules} rowKey={row => row.id} /></CardBody></Card>
  </>;
}
