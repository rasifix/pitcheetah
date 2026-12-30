import { groupPublicTournamentRules } from '@pitcheetah/shared/domain/regulations';
import type { CommonRuleEntry } from '@pitcheetah/shared/domain/regulations';
import type {
  ForfeitScore,
  RuleExternalReference,
} from '@pitcheetah/shared/domain/types';
import type { PublicEventSnapshotDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { formatTournamentLabel } from '../../components/domain/formatHelpers';
import {
  Card,
  CardBody,
  CardHeader,
  Stack,
  Table,
  Text,
} from '../../components/ui';
import type { TableColumn } from '../../components/ui';
import { DifferingRulesCard } from './DifferingRulesCard';
import {
  ExternalRefAlert,
  isExplanationRedundant,
} from './RuleDisplayPrimitives';
import styles from './RegulationsList.module.css';

type Tournament = PublicEventSnapshotDto['tournaments'][number];

type RuleRow = {
  id: string;
  label: string;
  summary?: string;
  explanation: string;
  excludedLabels?: string[];
};

function SharedRulesCard({
  header,
  externalRef,
  entries,
  forfeitScore,
}: {
  header: { title: string; subtitle?: string };
  externalRef?: { reference: RuleExternalReference; excludedLabels?: string[] };
  entries: CommonRuleEntry[];
  forfeitScore?: ForfeitScore;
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
      render: (row) => {
        const excludedNote = row.excludedLabels?.length
          ? `${t.regulations.notApplicableForPrefix}: ${row.excludedLabels.join(', ')}`
          : undefined;
        const hideExplanation = isExplanationRedundant(
          row.summary,
          row.explanation,
        );
        return (
          <Stack gap={1}>
            {row.summary ? (
              <Text as="span" weight="medium">
                {row.summary}
              </Text>
            ) : null}
            {!hideExplanation && (
              <span className={styles.explanation}>
                <Text
                  as="span"
                  size={row.summary ? 'sm' : 'base'}
                  tone={row.summary ? 'muted' : 'default'}
                >
                  {row.explanation}
                </Text>
              </span>
            )}
            {excludedNote && (
              <Text as="span" size="xs" tone="subtle">
                {excludedNote}
              </Text>
            )}
          </Stack>
        );
      },
    },
  ];

  const rows: RuleRow[] = [
    ...entries.map((entry) => ({
      id: entry.id,
      label: entry.title,
      ...(entry.summary ? { summary: entry.summary } : {}),
      explanation: entry.explanation,
      ...(entry.excludedTournamentLabels?.length
        ? { excludedLabels: entry.excludedTournamentLabels }
        : {}),
    })),
    ...(forfeitScore
      ? [
          {
            id: 'forfeit_score',
            label: t.regulations.forfeitLabel,
            summary: `${forfeitScore.winner}:${forfeitScore.loser}`,
            explanation: t.regulations.forfeitExplanation,
          },
        ]
      : []),
  ];

  const externalExcludedNote = externalRef?.excludedLabels?.length
    ? `${t.regulations.notApplicableForPrefix}: ${externalRef.excludedLabels.join(', ')}`
    : undefined;

  return (
    <Card>
      <CardHeader>
        <Stack gap={1}>
          <Text as="h2" size="base" weight="bold">
            {header.title}
          </Text>
          {header.subtitle && (
            <Text as="p" size="xs" tone="muted">
              {header.subtitle}
            </Text>
          )}
        </Stack>
      </CardHeader>
      <CardBody compact>
        <Stack gap={3}>
          {externalRef && (
            <ExternalRefAlert
              reference={externalRef.reference}
              excludedNote={externalExcludedNote}
            />
          )}
          {rows.length > 0 && (
            <div className={styles.ruleTable}>
              <Table
                compact
                columns={columns}
                rows={rows}
                rowKey={(row) => row.id}
              />
            </div>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}

export function TournamentRules({
  tournaments,
}: {
  tournaments: Tournament[];
}) {
  const { t } = useI18n();
  const grouped = groupPublicTournamentRules(
    tournaments.map((tour) => ({
      id: tour.id,
      label: formatTournamentLabel(tour, t),
      categoryKey: tour.sfvCategory,
      categoryLabel: t.categories[tour.sfvCategory],
      rules: tour.rules,
    })),
  );

  if (grouped.mode === 'empty') {
    return null;
  }

  if (grouped.mode === 'single') {
    const title = grouped.singleTournamentLabel
      ? `${t.regulations.sectionRulesHeading} — ${grouped.singleTournamentLabel}`
      : t.regulations.sectionRulesHeading;
    return (
      <SharedRulesCard
        header={{ title }}
        externalRef={
          grouped.commonExternalReference
            ? { reference: grouped.commonExternalReference }
            : undefined
        }
        entries={grouped.commonEntries}
        forfeitScore={grouped.commonForfeitScore}
      />
    );
  }

  const hasSharedSection =
    Boolean(grouped.commonExternalReference) ||
    grouped.commonEntries.length > 0 ||
    Boolean(grouped.commonForfeitScore);
  const hasDifferencesSection =
    grouped.differingExternalReferences.length > 0 ||
    grouped.differingRules.length > 0 ||
    grouped.differingForfeitScores.length > 0;
  const hasAnyExceptions =
    hasDifferencesSection ||
    Boolean(grouped.commonExternalReferenceExcludedLabels?.length) ||
    grouped.commonEntries.some((entry) => Boolean(entry.excludedTournamentLabels?.length));

  const sharedHeader = hasAnyExceptions
    ? {
        title: t.regulations.sectionSharedRules,
        subtitle: hasDifferencesSection
          ? t.regulations.sectionSharedRulesHint
          : undefined,
      }
    : { title: t.regulations.sectionSharedRulesAll };

  return (
    <Stack gap={5}>
      {hasSharedSection && (
        <SharedRulesCard
          header={sharedHeader}
          externalRef={
            grouped.commonExternalReference
              ? {
                  reference: grouped.commonExternalReference,
                  excludedLabels: grouped.commonExternalReferenceExcludedLabels,
                }
              : undefined
          }
          entries={grouped.commonEntries}
          forfeitScore={grouped.commonForfeitScore}
        />
      )}
      {hasDifferencesSection && (
        <DifferingRulesCard
          differingExternalReferences={grouped.differingExternalReferences}
          differingRules={grouped.differingRules}
          differingForfeitScores={grouped.differingForfeitScores}
        />
      )}
    </Stack>
  );
}
