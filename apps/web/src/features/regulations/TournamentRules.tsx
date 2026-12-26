import { SFV_REGULATIONS_PDF_URL } from '@pitcheetah/shared/domain/regulations';
import type { PublicEventSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Badge, Card, CardBody, CardHeader, Inline, Stack, Table, Text } from '../../components/ui';
import type { TableColumn } from '../../components/ui';

type Tournament = PublicEventSnapshotDto['tournaments'][number];
type RuleRow = { id: string; label: string; value: string };

export function TournamentRules({ tournaments }: { tournaments: Tournament[] }) {
  const { t } = useI18n();
  const rv = t.regulations.ruleValues;
  const columns: TableColumn<RuleRow>[] = [
    { key: 'label', header: '', render: row => <Text as="span" weight="semibold">{row.label}</Text> },
    { key: 'value', header: '', render: row => row.value },
  ];
  return <Stack gap={4}>
    <Text as="h2" size="lg" weight="bold">{t.regulations.sectionCategoryRules}</Text>
    {tournaments.map(tour => {
      const isOutdoorSfv = tour.rules.presetId === 'SFV_OUTDOOR' || tour.playersOnPitch === 'SFV';
      const rows: RuleRow[] = isOutdoorSfv ? [
        { id: 'preset', label: t.regulations.ruleLabels.preset, value: rv[tour.rules.presetId] },
        { id: 'pens', label: t.regulations.ruleLabels.penalties, value: String(tour.rules.penaltyKickersCount) },
        { id: 'forfeit', label: t.regulations.ruleLabels.forfeit, value: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}` },
        { id: 'yellow', label: t.regulations.ruleLabels.yellowCard, value: `${tour.rules.yellowCardMinutes} min` },
        { id: 'red', label: t.regulations.ruleLabels.redCard, value: rv[tour.rules.redCardSanction] },
      ] : [
        { id: 'preset', label: t.regulations.ruleLabels.preset, value: rv[tour.rules.presetId] },
        { id: 'offside', label: t.regulations.ruleLabels.offside, value: tour.rules.offside ? t.common.yes : t.common.no },
        { id: 'backpass', label: t.regulations.ruleLabels.backPass, value: tour.rules.backPassRule ? t.common.yes : t.common.no },
        { id: 'sidelines', label: t.regulations.ruleLabels.sidelines, value: rv[tour.rules.sidelines] },
        { id: 'subs', label: t.regulations.ruleLabels.substitutions, value: rv[tour.rules.substitutions] },
        { id: 'gk', label: t.regulations.ruleLabels.gkDistribution, value: rv[tour.rules.goalkeeperDistribution] },
        { id: 'zone', label: t.regulations.ruleLabels.goalZone, value: rv[tour.rules.goalScoringZone] },
        { id: 'tackle', label: t.regulations.ruleLabels.slidingTackles, value: rv[tour.rules.slidingTackles] },
        { id: 'freekicks', label: t.regulations.ruleLabels.freeKicks, value: rv[tour.rules.freeKicks] },
        { id: 'restarts', label: t.regulations.ruleLabels.restarts, value: rv[tour.rules.restarts] },
        { id: 'ceiling', label: t.regulations.ruleLabels.ceilingHit, value: rv[tour.rules.ceilingHit] },
        { id: 'ball', label: t.regulations.ruleLabels.ballType, value: rv[tour.rules.ballType] },
        { id: 'pens', label: t.regulations.ruleLabels.penalties, value: String(tour.rules.penaltyKickersCount) },
        { id: 'forfeit', label: t.regulations.ruleLabels.forfeit, value: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}` },
        { id: 'yellow', label: t.regulations.ruleLabels.yellowCard, value: `${tour.rules.yellowCardMinutes} min` },
        { id: 'red', label: t.regulations.ruleLabels.redCard, value: rv[tour.rules.redCardSanction] },
      ];
      return <Card key={tour.id}>
        <CardHeader><Inline gap={2} wrap><Text as="h3" size="base" weight="bold">{tour.customName}</Text><Badge tone="category">{t.categories[tour.sfvCategory]}</Badge></Inline><Badge tone="neutral">{rv[tour.rules.presetId]}</Badge></CardHeader>
        <CardBody compact><Stack gap={3}>
          {isOutdoorSfv && <Alert tone="info">{t.regulations.ruleValues.SFV_OUTDOOR_GENERAL_NOTICE}{' '}<a href={SFV_REGULATIONS_PDF_URL} target="_blank" rel="noreferrer"><strong>{t.regulations.ruleLabels.sfvFormatLinkLabel} ↗</strong></a></Alert>}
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
