import { Link } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Container,
  Grid,
  Inline,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import { DemoCloneCard } from './DemoCloneCard';
import { useDemoSession } from './useDemoSession';
import styles from './DemoHub.module.css';

export interface DemoHubProps {
  initialEventId?: string;
  initialTournamentId?: string;
}

export function DemoHub({
  initialEventId,
  initialTournamentId,
}: DemoHubProps) {
  const { t } = useI18n();
  const {
    state,
    activeSamplePreset,
    resetDemo,
    loadSample,
    loadCloned,
    toggleShowScores,
  } = useDemoSession();

  const { event, tournament, source } = state;
  const tournamentLabel = formatTournamentLabel(tournament, t);
  const liveCount = tournament.matches.filter((m) => m.status === 'LIVE').length;
  const doneCount = tournament.matches.filter(
    (m) => m.status === 'FINISHED' || m.status === 'FORFEITED',
  ).length;

  const modes = [
    {
      key: 'scorekeeper',
      title: t.desk.modeScorekeeper,
      badge: t.desk.scorekeeperBadge,
      tone: 'primary' as const,
      desc: t.demo.scorekeeperDesc,
      to: '/demo/scorekeeper',
    },
    {
      key: 'speaker',
      title: t.desk.modeSpeaker,
      badge: t.desk.speakerBadge,
      tone: 'warning' as const,
      desc: t.demo.speakerDesc,
      to: '/demo/speaker',
    },
    {
      key: 'tv',
      title: t.demo.navTv,
      badge: '16:9 TV',
      tone: 'field' as const,
      desc: t.demo.tvDesc,
      to: '/demo/tv',
    },
    {
      key: 'visitor',
      title: t.demo.navVisitor,
      badge: t.common.live,
      tone: 'field' as const,
      desc: t.demo.visitorDesc,
      to: '/demo/visitor',
    },
  ];

  return (
    <Container size="lg">
      <Stack gap={6}>
        <PageHeader
          breadcrumbs={[
            { to: '/', label: t.common.allTournaments },
            { label: t.demo.modeLabel },
          ]}
          title={t.demo.hubTitle}
          subtitle={t.demo.hubSubtitle}
          actions={
            <Button variant="secondary" size="sm" onClick={resetDemo}>
              {t.demo.resetBtn}
            </Button>
          }
        />

        <Alert tone="info">{t.demo.crossTabHint}</Alert>

        <Card tone="highlight">
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.demo.activeSourceHeading}
            </Text>
            <Badge tone={source.kind === 'cloned' ? 'warning' : 'primary'}>
              {source.kind === 'cloned'
                ? t.demo.sourceClonedBadge
                : t.demo.sourceSampleBadge}
            </Badge>
          </CardHeader>
          <CardBody>
            <Stack gap={2}>
              <Inline gap={2} wrap>
                <Text as="span" size="lg" weight="bold">
                  {tournamentLabel}
                </Text>
                {liveCount > 0 && <Badge tone="live">{t.common.live}</Badge>}
              </Inline>
              <Text size="sm" tone="muted" tabular>
                {event.name} · {event.venue} · {tournament.teams.length}{' '}
                {t.fields.team} · {tournament.fieldCount} {t.fields.field} ·{' '}
                {doneCount}/{tournament.matches.length} {t.fields.matches}
              </Text>
              {source.kind === 'cloned' && (
                <Text size="xs" tone="subtle">
                  {t.demo.sourceClonedFrom
                    .replace('{event}', source.sourceEventName)
                    .replace('{tournament}', tournamentLabel)}
                </Text>
              )}
            </Stack>
          </CardBody>
        </Card>

        <Stack gap={3}>
          <Text as="h2" size="lg" weight="bold">
            {t.demo.modesHeading}
          </Text>
          <Grid columns={3} gap={4}>
            {modes.map((mode) => (
              <Card key={mode.key}>
                <CardHeader>
                  <Text as="h3" size="base" weight="bold">
                    {mode.title}
                  </Text>
                  <Badge tone={mode.tone}>{mode.badge}</Badge>
                </CardHeader>
                <CardBody>
                  <Stack gap={4}>
                    <Text size="sm" tone="muted">
                      {mode.desc}
                    </Text>
                    <Inline gap={2} wrap>
                      <Link to={mode.to} className={styles.actionLinkPrimary}>
                        {t.demo.openHereBtn}
                      </Link>
                      <a
                        href={mode.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.actionLinkSecondary}
                      >
                        {t.demo.openNewTabBtn}
                      </a>
                    </Inline>
                  </Stack>
                </CardBody>
              </Card>
            ))}
          </Grid>
        </Stack>

        <Stack gap={3}>
          <Text as="h2" size="lg" weight="bold">
            {t.demo.sourceHeading}
          </Text>
          <Grid columns={3} gap={4}>
            <Card>
              <CardHeader>
                <Text as="h3" size="base" weight="bold">
                  {t.demo.sampleCardTitle}
                </Text>
                {activeSamplePreset === 'standard' && (
                  <Badge tone="primary">{t.demo.sampleActiveLabel}</Badge>
                )}
              </CardHeader>
              <CardBody>
                <Stack gap={3}>
                  <Text size="sm" tone="muted">
                    {t.demo.sampleCardDesc}
                  </Text>
                  <Inline justify="start">
                    <Button
                      variant={
                        activeSamplePreset === 'standard'
                          ? 'secondary'
                          : 'primary'
                      }
                      size="sm"
                      onClick={() => loadSample('standard')}
                    >
                      {t.demo.loadSampleBtn}
                    </Button>
                  </Inline>
                </Stack>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <Text as="h3" size="base" weight="bold">
                  {t.demo.sampleLargeCardTitle}
                </Text>
                {activeSamplePreset === 'large' && (
                  <Badge tone="primary">{t.demo.sampleActiveLabel}</Badge>
                )}
              </CardHeader>
              <CardBody>
                <Stack gap={3}>
                  <Text size="sm" tone="muted">
                    {t.demo.sampleLargeCardDesc}
                  </Text>
                  <Inline justify="start">
                    <Button
                      variant={
                        activeSamplePreset === 'large' ? 'secondary' : 'primary'
                      }
                      size="sm"
                      onClick={() => loadSample('large')}
                    >
                      {t.demo.loadLargeSampleBtn}
                    </Button>
                  </Inline>
                </Stack>
              </CardBody>
            </Card>

            <DemoCloneCard
              activeSource={source}
              activeTournamentLabel={tournamentLabel}
              initialEventId={initialEventId}
              initialTournamentId={initialTournamentId}
              onClone={loadCloned}
            />
          </Grid>
        </Stack>

        <Card>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.demo.optionsHeading}
            </Text>
          </CardHeader>
          <CardBody>
            <Checkbox
              label={t.demo.showScoresToggleLabel}
              checked={tournament.showScoresPublicly}
              onChange={toggleShowScores}
            />
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
}
