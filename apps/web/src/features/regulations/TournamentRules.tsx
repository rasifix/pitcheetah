import type { PublicEventSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  Inline,
  Stack,
  Table,
  Text,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import styles from './RegulationsList.module.css';

type Tournament = PublicEventSnapshotDto['tournaments'][number];
type RuleRow = {
  id: string;
  label: string;
  summary?: string;
  explanation: string;
};

export function TournamentRules({
  tournaments,
}: {
  tournaments: Tournament[];
}) {
  const { t } = useI18n();
  const columns: TableColumn<RuleRow>[] = [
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
      render: (row) =>
        row.summary ? (
          <Stack gap={1}>
            <Text as="span" weight="medium">
              {row.summary}
            </Text>
            <span className={styles.explanation}>
              <Text as="span" size="sm" tone="muted">
                {row.explanation}
              </Text>
            </span>
          </Stack>
        ) : (
          <span className={styles.explanation}>
            <Text as="span">{row.explanation}</Text>
          </span>
        ),
    },
  ];

  return (
    <Stack gap={4}>
      <Text as="h2" size="lg" weight="bold">
        {t.regulations.sectionCategoryRules}
      </Text>
      {tournaments.map((tour) => {
        const rows: RuleRow[] = [
          ...tour.rules.entries.map((entry) => ({
            id: entry.id,
            label: entry.title,
            ...(entry.summary ? { summary: entry.summary } : {}),
            explanation: entry.explanation,
          })),
          {
            id: 'forfeit_score',
            label: t.regulations.forfeitLabel,
            summary: `${tour.rules.forfeitScore.winner}:${tour.rules.forfeitScore.loser}`,
            explanation: t.regulations.forfeitExplanation,
          },
        ];

        return (
          <Card key={tour.id}>
            <CardHeader>
              <Inline gap={2} wrap>
                <Text as="h3" size="base" weight="bold">
                  {tour.customName}
                </Text>
                <Badge tone="category">{t.categories[tour.sfvCategory]}</Badge>
              </Inline>
            </CardHeader>
            <CardBody compact>
              <Stack gap={3}>
                {tour.rules.externalReference && (
                  <Alert tone="info">
                    {tour.rules.externalReference.notice
                      ? `${tour.rules.externalReference.notice} `
                      : ''}
                    <a
                      href={tour.rules.externalReference.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <strong>{tour.rules.externalReference.label} ↗</strong>
                    </a>
                  </Alert>
                )}
                <Table
                  columns={columns}
                  rows={rows}
                  rowKey={(row) => row.id}
                />
              </Stack>
            </CardBody>
          </Card>
        );
      })}
    </Stack>
  );
}
