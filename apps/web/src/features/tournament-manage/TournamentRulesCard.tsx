import { useState } from 'react';
import {
  createTournamentRulesFromTemplate,
  resolveTournamentRules,
} from '@pitcheetah/shared/domain/regulations';
import type {
  CustomRuleEntry,
  TournamentRuleOverride,
  TournamentRules,
  TournamentRuleTemplate,
} from '@pitcheetah/shared/domain/types';
import { useRuleTemplates } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Grid,
  Inline,
  Input,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';
import { CustomTournamentRulesSection } from './CustomTournamentRulesSection';
import { TemplateRuleRow } from './TemplateRuleRow';
import styles from './TournamentRulesCard.module.css';

export function TournamentRulesCard({
  tournament,
  updateTournament,
  handleApiError,
}: Pick<Management, 'tournament' | 'updateTournament' | 'handleApiError'>) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const templatesQuery = useRuleTemplates('de');
  const [pendingTemplate, setPendingTemplate] =
    useState<TournamentRuleTemplate | null>(null);

  const templates = templatesQuery.data?.tournamentTemplates ?? [];
  const activeTemplate = templates.find(
    (tpl) => tpl.id === tournament.rules.templateId,
  );
  const resolved = resolveTournamentRules(
    tournament.rules,
    activeTemplate,
    tournament.sfvCategory,
  );

  const saveRules = (nextRules: TournamentRules) => {
    updateTournament.mutate({ tournamentId: tournament.id, patch: { rules: nextRules } }, { onError: handleApiError });
  };

  const handleSelectTemplate = (nextId: string) => {
    const nextTpl = templates.find((tpl) => tpl.id === nextId);
    if (!nextTpl || nextTpl.id === tournament.rules.templateId) return;
    if (tournament.rules.overrides.length > 0 || resolved.forfeitScoreOverridden) {
      setPendingTemplate(nextTpl);
      return;
    }
    saveRules(createTournamentRulesFromTemplate(nextTpl, tournament.rules.customRules));
  };

  const upsertOverride = (override: TournamentRuleOverride) => {
    saveRules({
      ...tournament.rules,
      overrides: [...tournament.rules.overrides.filter((item) => item.ruleKey !== override.ruleKey), override],
    });
  };

  const resetOverride = (ruleKey: string) => {
    saveRules({
      ...tournament.rules,
      overrides: tournament.rules.overrides.filter((item) => item.ruleKey !== ruleKey),
    });
  };

  const updateCustomRules = (customRules: CustomRuleEntry[]) => {
    saveRules({ ...tournament.rules, customRules });
  };

  const templateRules = resolved.rules.filter((r) => r.provenance !== 'CUSTOM');
  const templateCount = templateRules.filter((r) => r.provenance === 'TEMPLATE').length;
  const overriddenCount =
    templateRules.filter((r) => r.provenance === 'OVERRIDDEN').length + (resolved.forfeitScoreOverridden ? 1 : 0);
  const excludedCount = templateRules.filter((r) => r.provenance === 'EXCLUDED').length;
  const customCount = tournament.rules.customRules.length;

  return (
    <>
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
              <Select
                label={re.templateLabel}
                value={tournament.rules.templateId}
                disabled={
                  updateTournament.isPending || templatesQuery.isLoading
                }
                onChange={(e) => handleSelectTemplate(e.target.value)}
              >
                {templates.length > 0 ? (
                  templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))
                ) : (
                  <option value={tournament.rules.templateId}>
                    {re.fallbackTemplateNames[tournament.rules.templateId] ??
                      tournament.rules.templateId}
                  </option>
                )}
              </Select>

              <Stack gap={2}>
                <Input
                  label={re.forfeitScoreLabel}
                  type="number"
                  min={1}
                  max={20}
                  disabled={updateTournament.isPending}
                  value={tournament.rules.forfeitScore.winner}
                  onChange={(e) => saveRules({
                    ...tournament.rules,
                    forfeitScore: { winner: Math.max(1, Number.parseInt(e.target.value, 10) || 1), loser: 0 },
                  })}
                />
                <Inline gap={2} wrap>
                  <Badge tone={resolved.forfeitScoreOverridden ? 'warning' : 'neutral'}>
                    {resolved.forfeitScoreOverridden ? re.provenanceOverridden : re.provenanceTemplate}
                  </Badge>
                  {resolved.forfeitScoreOverridden && activeTemplate && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={updateTournament.isPending}
                      onClick={() => saveRules({ ...tournament.rules, forfeitScore: { ...activeTemplate.defaultForfeitScore } })}
                    >
                      {re.forfeitResetBtn
                        .replace('{winner}', String(activeTemplate.defaultForfeitScore.winner))
                        .replace('{loser}', String(activeTemplate.defaultForfeitScore.loser))}
                    </Button>
                  )}
                </Inline>
              </Stack>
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
                      disabled={updateTournament.isPending}
                      onSaveOverride={upsertOverride}
                      onResetOverride={resetOverride}
                    />
                  ))}
                </Stack>
              </>
            )}

            <CustomTournamentRulesSection
              customRules={tournament.rules.customRules}
              disabled={updateTournament.isPending}
              onChange={updateCustomRules}
            />
          </Stack>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingTemplate)}
        title={re.switchTemplateConfirmTitle}
        confirmLabel={t.actions.confirm}
        cancelLabel={t.actions.cancel}
        confirmVariant="primary"
        onClose={() => setPendingTemplate(null)}
        onConfirm={() => {
          if (!pendingTemplate) return;
          saveRules(
            createTournamentRulesFromTemplate(
              pendingTemplate,
              tournament.rules.customRules,
            ),
          );
          setPendingTemplate(null);
        }}
      >
        <Text size="sm">
          {re.switchTemplateConfirmBody.replace(
            '{name}',
            pendingTemplate?.name ?? '',
          )}
        </Text>
      </ConfirmDialog>
    </>
  );
}
