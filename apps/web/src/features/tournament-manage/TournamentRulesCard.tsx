import { resolveTournamentRules } from '@pitcheetah/shared/domain/regulations';
import type {
  CustomRuleEntry,
  TournamentRuleOverride,
  TournamentRules,
} from '@pitcheetah/shared/domain/types';
import type { OrganizerTournamentDto } from '../../api/types';
import { useRuleTemplates } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Stack,
  Text,
} from '../../components/ui';
import type { TournamentPatch } from './types';
import { CustomTournamentRulesSection } from './CustomTournamentRulesSection';
import { ForfeitScoreControl } from './ForfeitScoreControl';
import { TemplateRuleRow } from './TemplateRuleRow';
import styles from './TournamentRulesCard.module.css';

export function TournamentRulesCard({
  tournament,
  isUpdating,
  onUpdateTournament,
}: {
  tournament: OrganizerTournamentDto;
  isUpdating: boolean;
  onUpdateTournament: (patch: TournamentPatch) => void;
}) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const templatesQuery = useRuleTemplates('de');

  const templates = templatesQuery.data?.tournamentTemplates ?? [];
  const activeTemplate = templates.find(
    (tpl) => tpl.id === tournament.rules.templateId,
  );
  const activeTemplateName =
    activeTemplate?.name ??
    re.fallbackTemplateNames[tournament.rules.templateId] ??
    tournament.rules.templateId;
  const resolved = resolveTournamentRules(
    tournament.rules,
    activeTemplate,
    tournament.sfvCategory,
  );

  const saveRules = (nextRules: TournamentRules) => {
    onUpdateTournament({ rules: nextRules });
  };

  const upsertOverride = (override: TournamentRuleOverride) => {
    saveRules({
      ...tournament.rules,
      overrides: [
        ...tournament.rules.overrides.filter(
          (item) => item.ruleKey !== override.ruleKey,
        ),
        override,
      ],
    });
  };

  const resetOverride = (ruleKey: string) => {
    saveRules({
      ...tournament.rules,
      overrides: tournament.rules.overrides.filter(
        (item) => item.ruleKey !== ruleKey,
      ),
    });
  };

  const updateCustomRules = (customRules: CustomRuleEntry[]) => {
    saveRules({ ...tournament.rules, customRules });
  };

  const templateRules = resolved.rules.filter((r) => r.provenance !== 'CUSTOM');
  const templateCount = templateRules.filter(
    (r) => r.provenance === 'TEMPLATE',
  ).length;
  const overriddenCount =
    templateRules.filter((r) => r.provenance === 'OVERRIDDEN').length +
    (resolved.forfeitScoreOverridden ? 1 : 0);
  const excludedCount = templateRules.filter(
    (r) => r.provenance === 'EXCLUDED',
  ).length;
  const customCount = tournament.rules.customRules.length;

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.regulations.sectionCategoryRules}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          {templatesQuery.isError && (
            <Alert tone="danger">{re.templateLoadError}</Alert>
          )}

          <Grid columns={2} gap={3}>
            <Stack gap={1}>
              <Text size="xs" weight="semibold" tone="muted">
                {re.templateLabel}
              </Text>
              <Text size="base" weight="bold">
                {activeTemplateName}
              </Text>
              <Text size="xs" tone="subtle">
                {re.templateManagedInFormatHint}
              </Text>
            </Stack>

            <ForfeitScoreControl
              forfeitScore={tournament.rules.forfeitScore}
              defaultForfeitScore={activeTemplate?.defaultForfeitScore}
              overridden={resolved.forfeitScoreOverridden}
              disabled={isUpdating}
              onSave={(forfeitScore) =>
                saveRules({ ...tournament.rules, forfeitScore })
              }
            />
          </Grid>

          {resolved.externalReference && (
            <Alert tone="info">
              {resolved.externalReference.notice
                ? `${resolved.externalReference.notice} `
                : ''}
              <a
                href={resolved.externalReference.url}
                target="_blank"
                rel="noreferrer"
              >
                <strong>{resolved.externalReference.label} ↗</strong>
              </a>
            </Alert>
          )}

          {templatesQuery.isLoading ? (
            <Text size="sm" tone="muted">
              {re.loadingTemplates}
            </Text>
          ) : (
            <>
              <div className={styles.provenanceBar}>
                <Text size="xs" weight="semibold" tone="muted">
                  {re.provenanceSummary
                    .replace('{templateCount}', String(templateCount))
                    .replace('{overriddenCount}', String(overriddenCount))
                    .replace('{excludedCount}', String(excludedCount))
                    .replace('{customCount}', String(customCount))}
                </Text>
              </div>

              <Stack gap={2}>
                <Text as="h3" size="base" weight="bold">
                  {re.templateRulesHeading}
                </Text>
                {templateRules.map((rule) => (
                  <TemplateRuleRow
                    key={rule.id}
                    rule={rule}
                    disabled={isUpdating}
                    onSaveOverride={upsertOverride}
                    onResetOverride={resetOverride}
                  />
                ))}
              </Stack>
            </>
          )}

          <CustomTournamentRulesSection
            customRules={tournament.rules.customRules}
            disabled={isUpdating}
            onChange={updateCustomRules}
          />
        </Stack>
      </CardBody>
    </Card>
  );
}
