import {
  resolveBackPassMode,
  RULE_PRESETS,
  SFV_REGULATIONS_PDF_URL,
} from '@pitcheetah/shared/domain/regulations';
import type { PublicEventSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Badge, Card, CardBody, CardHeader, Inline, Stack, Table, Text } from '../../components/ui';
import type { TableColumn } from '../../components/ui';

type Tournament = PublicEventSnapshotDto['tournaments'][number];
type RuleRow = { id: string; label: string; value: string; detail?: string };

export function TournamentRules({ tournaments }: { tournaments: Tournament[] }) {
  const { t } = useI18n();
  const rv = t.regulations.ruleValues;
  const rd = t.regulations.ruleDescriptions;
  const rl = t.regulations.ruleLabels;
  const columns: TableColumn<RuleRow>[] = [
    { key: 'label', header: '', render: row => <Text as="span" weight="semibold">{row.label}</Text> },
    {
      key: 'value',
      header: '',
      render: row =>
        row.detail ? (
          <Stack gap={1}>
            <Text as="span" weight="medium">{row.value}</Text>
            <Text as="span" size="sm" tone="muted">{row.detail}</Text>
          </Stack>
        ) : (
          row.value
        ),
    },
  ];
  return <Stack gap={4}>
    <Text as="h2" size="lg" weight="bold">{t.regulations.sectionCategoryRules}</Text>
    {tournaments.map(tour => {
      const isOutdoorSfv = tour.rules.presetId === 'SFV_OUTDOOR' || tour.playersOnPitch === 'SFV';
      const backPassMode = resolveBackPassMode(tour.rules);
      const backPassKey = `BACKPASS_${backPassMode}` as const;
      const cornerKick =
        tour.rules.cornerKick ??
        RULE_PRESETS[tour.rules.presetId].cornerKick ??
        'INDIRECT_KICK';
      const cornerKey = `CORNER_${cornerKick}` as const;
      const restartDistance =
        tour.rules.restartDistanceMeters ??
        RULE_PRESETS[tour.rules.presetId].restartDistanceMeters;
      const yellowDetail =
        tour.rules.yellowCardMinutes > 0
          ? rd.yellowCard.replace('{minutes}', String(tour.rules.yellowCardMinutes))
          : undefined;
      const rows: RuleRow[] = isOutdoorSfv ? [
        { id: 'preset', label: rl.preset, value: rv[tour.rules.presetId] },
        { id: 'pens', label: rl.penalties, value: String(tour.rules.penaltyKickersCount) },
        { id: 'forfeit', label: rl.forfeit, value: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}` },
        { id: 'yellow', label: rl.yellowCard, value: `${tour.rules.yellowCardMinutes} min`, detail: yellowDetail },
        { id: 'red', label: rl.redCard, value: rv[tour.rules.redCardSanction], detail: rd[tour.rules.redCardSanction] },
      ] : [
        { id: 'preset', label: rl.preset, value: rv[tour.rules.presetId] },
        { id: 'offside', label: rl.offside, value: tour.rules.offside ? t.common.yes : t.common.no, detail: tour.rules.offside ? rd.offsideYes : rd.offsideNo },
        { id: 'backpass', label: rl.backPass, value: rv[backPassKey], detail: rd[backPassKey] },
        { id: 'sidelines', label: rl.sidelines, value: rv[tour.rules.sidelines], detail: rd[tour.rules.sidelines] },
        { id: 'corner', label: rl.cornerKick, value: rv[cornerKey], detail: rd[cornerKey] },
        { id: 'subs', label: rl.substitutions, value: rv[tour.rules.substitutions], detail: rd[tour.rules.substitutions] },
        {
          id: 'gk',
          label: rl.gkDistribution,
          value: rv[tour.rules.goalkeeperDistribution],
          detail: tour.rules.goalkeeperDistribution === 'ANYWHERE' ? rd.GK_ANYWHERE : rd.OWN_HALF_FIRST,
        },
        {
          id: 'zone',
          label: rl.goalZone,
          value: tour.rules.goalScoringZone === 'ANYWHERE' ? rv.GOAL_ZONE_ANYWHERE : rv.OPPONENT_HALF_ONLY,
          detail: tour.rules.goalScoringZone === 'ANYWHERE' ? rd.GOAL_ZONE_ANYWHERE : rd.OPPONENT_HALF_ONLY,
        },
        { id: 'tackle', label: rl.slidingTackles, value: rv[tour.rules.slidingTackles], detail: rd[tour.rules.slidingTackles] },
        { id: 'freekicks', label: rl.freeKicks, value: rv[tour.rules.freeKicks], detail: rd[tour.rules.freeKicks] },
        { id: 'restarts', label: rl.restarts, value: rv[tour.rules.restarts], detail: rd[tour.rules.restarts] },
        ...(restartDistance !== undefined
          ? [{ id: 'distance', label: rl.restartDistance, value: `${restartDistance} m`, detail: rd.restartDistance.replace('{meters}', String(restartDistance)) }]
          : []),
        { id: 'ceiling', label: rl.ceilingHit, value: rv[tour.rules.ceilingHit], detail: rd[tour.rules.ceilingHit] },
        { id: 'ball', label: rl.ballType, value: rv[tour.rules.ballType] },
        { id: 'pens', label: rl.penalties, value: String(tour.rules.penaltyKickersCount) },
        { id: 'forfeit', label: rl.forfeit, value: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}` },
        { id: 'yellow', label: rl.yellowCard, value: `${tour.rules.yellowCardMinutes} min`, detail: yellowDetail },
        { id: 'red', label: rl.redCard, value: rv[tour.rules.redCardSanction], detail: rd[tour.rules.redCardSanction] },
      ];
      return <Card key={tour.id}>
        <CardHeader><Inline gap={2} wrap><Text as="h3" size="base" weight="bold">{tour.customName}</Text><Badge tone="category">{t.categories[tour.sfvCategory]}</Badge></Inline><Badge tone="neutral">{rv[tour.rules.presetId]}</Badge></CardHeader>
        <CardBody compact><Stack gap={3}>
          {isOutdoorSfv && <Alert tone="info">{rv.SFV_OUTDOOR_GENERAL_NOTICE}{' '}<a href={SFV_REGULATIONS_PDF_URL} target="_blank" rel="noreferrer"><strong>{rl.sfvFormatLinkLabel} ↗</strong></a></Alert>}
          <Table columns={columns} rows={rows} rowKey={row => row.id} />
          {tour.rules.customNotes && (
            <Alert tone="info">
              <Text as="span" size="sm">{tour.rules.customNotes}</Text>
            </Alert>
          )}
        </Stack></CardBody>
      </Card>;
    })}
  </Stack>;
}
