import { SFV_REGULATIONS_PDF_URL } from '@pitcheetah/shared/domain/regulations';
import type { PublicEventSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Badge, Card, CardBody, CardHeader, Inline, Stack, Table, Text } from '../../components/ui';
import type { TableColumn } from '../../components/ui';

type Tournament = PublicEventSnapshotDto['tournaments'][number];
type RuleRow = { id: string; label: string; value: string };

export function TournamentRules({ tournaments }: { tournaments: Tournament[] }) {
  const { t } = useI18n();
  const columns: TableColumn<RuleRow>[] = [
    { key: 'label', header: '', render: row => <Text as="span" weight="semibold">{row.label}</Text> },
    { key: 'value', header: '', render: row => row.value },
  ];
  return <Stack gap={4}>
    <Text as="h2" size="lg" weight="bold">{t.regulations.sectionCategoryRules}</Text>
    {tournaments.map(tour => {
      const rl = t.regulations.ruleLabels;
      const rv = t.regulations.ruleValues;
      const isOutdoorSfv = tour.rules.presetId === 'SFV_OUTDOOR' || tour.playersOnPitch === 'SFV';
      const rows: RuleRow[] = isOutdoorSfv ? [
        { id: 'preset', label: rl.preset, value: rv[tour.rules.presetId] },
        { id: 'pens', label: rl.penalties, value: String(tour.rules.penaltyKickersCount) },
        { id: 'forfeit', label: rl.forfeit, value: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}` },
        { id: 'yellow', label: rl.yellowCard, value: `${tour.rules.yellowCardMinutes} min` },
        { id: 'red', label: rl.redCard, value: rv[tour.rules.redCardSanction] },
      ] : [
        { id: 'preset', label: rl.preset, value: rv[tour.rules.presetId] },
        { id: 'offside', label: rl.offside, value: tour.rules.offside ? t.common.yes : t.common.no },
        { id: 'backpass', label: rl.backPass, value: tour.rules.backPassRule ? t.common.yes : t.common.no },
        { id: 'sidelines', label: rl.sidelines, value: rv[tour.rules.sidelines] },
        { id: 'subs', label: rl.substitutions, value: rv[tour.rules.substitutions] },
        { id: 'gk', label: rl.gkDistribution, value: rv[tour.rules.goalkeeperDistribution] },
        { id: 'zone', label: rl.goalZone, value: rv[tour.rules.goalScoringZone] },
        { id: 'tackle', label: rl.slidingTackles, value: rv[tour.rules.slidingTackles] },
        { id: 'freekicks', label: rl.freeKicks, value: rv[tour.rules.freeKicks] },
        { id: 'restarts', label: rl.restarts, value: rv[tour.rules.restarts] },
        { id: 'ceiling', label: rl.ceilingHit, value: rv[tour.rules.ceilingHit] },
        { id: 'ball', label: rl.ballType, value: rv[tour.rules.ballType] },
        { id: 'pens', label: rl.penalties, value: String(tour.rules.penaltyKickersCount) },
        { id: 'forfeit', label: rl.forfeit, value: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}` },
        { id: 'yellow', label: rl.yellowCard, value: `${tour.rules.yellowCardMinutes} min` },
        { id: 'red', label: rl.redCard, value: rv[tour.rules.redCardSanction] },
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
