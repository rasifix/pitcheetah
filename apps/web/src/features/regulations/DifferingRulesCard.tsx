import type {
  GroupedDifferingRule,
  GroupedExternalReference,
  GroupedForfeitVariant,
  GroupedRuleVariant,
} from '@pitcheetah/shared/domain/regulations';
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
import {
  ExternalRefAlert,
  isExplanationRedundant,
} from './RuleDisplayPrimitives';
import styles from './RegulationsList.module.css';

type DifferingRow = {
  id: string;
  title: string;
  variants: GroupedRuleVariant[];
};

export function DifferingRulesCard({
  differingExternalReferences,
  differingRules,
  differingForfeitScores,
}: {
  differingExternalReferences: GroupedExternalReference[];
  differingRules: GroupedDifferingRule[];
  differingForfeitScores: GroupedForfeitVariant[];
}) {
  const { t } = useI18n();
  const rows: DifferingRow[] = [
    ...differingRules.map((rule) => ({
      id: rule.key,
      title: rule.title,
      variants: rule.variants,
    })),
    ...(differingForfeitScores.length > 0
      ? [
          {
            id: 'forfeit_score',
            title: t.regulations.forfeitLabel,
            variants: differingForfeitScores.map((variant) => ({
              tournamentIds: variant.tournamentIds,
              tournamentLabels: variant.tournamentLabels,
              title: t.regulations.forfeitLabel,
              summary: `${variant.forfeitScore.winner}:${variant.forfeitScore.loser}`,
              explanation: t.regulations.forfeitExplanation,
            })),
          },
        ]
      : []),
  ];

  const columns: TableColumn<DifferingRow>[] = [
    {
      key: 'label',
      header: '',
      render: (row) => (
        <Text as="span" weight="semibold">
          {row.title}
        </Text>
      ),
    },
    {
      key: 'variants',
      header: '',
      render: (row) => (
        <div className={styles.variantList}>
          {row.variants.map((variant) => {
            const categoriesLabel = variant.tournamentLabels.join(', ');
            const headingText =
              variant.title !== row.title
                ? variant.summary
                  ? `${variant.title} — ${variant.summary}`
                  : variant.title
                : variant.summary;
            const hideExplanation = isExplanationRedundant(
              variant.summary,
              variant.explanation,
            );
            return (
              <div
                key={variant.tournamentIds.join('|')}
                className={styles.variantItem}
              >
                <div className={styles.variantHeader}>
                  <span className={styles.variantCategories}>
                    {categoriesLabel}
                  </span>
                  {headingText && (
                    <Text as="span" size="sm" weight="medium">
                      {headingText}
                    </Text>
                  )}
                </div>
                {!hideExplanation && (
                  <span className={styles.explanation}>
                    <Text as="span" size="sm" tone="muted">
                      {variant.explanation}
                    </Text>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.regulations.sectionCategoryDifferences}
        </Text>
      </CardHeader>
      <CardBody compact>
        <Stack gap={3}>
          {differingExternalReferences.map((item) => (
            <ExternalRefAlert
              key={item.tournamentIds.join('|')}
              reference={item.reference}
              categoryPrefix={item.tournamentLabels.join(', ')}
            />
          ))}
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
