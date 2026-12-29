import { useState } from 'react';
import { resolveTournamentRules } from '@pitcheetah/shared/domain/regulations';
import type { TournamentRuleTemplate } from '@pitcheetah/shared/domain/types';
import { HttpApiError } from '../../api/client';
import type { OrganizerTournamentDto } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  TournamentFormFields,
  type TournamentDraft,
} from '../../components/domain/TournamentFormFields';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  ConfirmDialog,
  Inline,
  Stack,
  Text,
} from '../../components/ui';
import {
  buildFormatPatch,
  findRuleTemplate,
  isFormatDraftDirty,
  isFormatDraftValid,
  resolveRuleTemplateName,
  tournamentToFormatDraft,
} from './formatModel';
import type { MutationCallbacks, TournamentPatch } from './types';

export interface FormatEditActions {
  onChangeDraft: (next: TournamentDraft) => void;
  onCancel: () => void;
  onSave: (patch: TournamentPatch, callbacks?: MutationCallbacks) => void;
}

export function ScheduleFormatCard({
  tournament,
  draft,
  isUpdating,
  actions,
  ruleTemplates = [],
}: {
  tournament: OrganizerTournamentDto;
  draft: TournamentDraft;
  isUpdating: boolean;
  actions: FormatEditActions;
  ruleTemplates?: TournamentRuleTemplate[];
}) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pendingTemplateSwitch, setPendingTemplateSwitch] = useState<{
    templateName: string;
    patch: TournamentPatch;
  } | null>(null);

  const baseline = tournamentToFormatDraft(tournament, t);
  const isDirty = isFormatDraftDirty(draft, baseline);
  const isValid = isFormatDraftValid(draft);

  const activeTemplate = findRuleTemplate(
    ruleTemplates,
    tournament.rules.templateId,
  );
  const resolved = resolveTournamentRules(
    tournament.rules,
    activeTemplate,
    tournament.sfvCategory,
  );
  const hasTemplateOverrides =
    tournament.rules.overrides.length > 0 || resolved.forfeitScoreOverridden;

  const commitSave = (patch: TournamentPatch) => {
    setSaveError(null);
    actions.onSave(patch, {
      onSuccess: () => {
        setSaveError(null);
        actions.onCancel();
      },
      onError: (err) => {
        setSaveError(
          err instanceof HttpApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : t.common.saveChangeError,
        );
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !isDirty || isUpdating) return;
    const patch = buildFormatPatch(draft, t);
    const templateChanged =
      draft.rules.templateId !== tournament.rules.templateId;
    if (templateChanged && hasTemplateOverrides) {
      const templateName = resolveRuleTemplateName(
        ruleTemplates,
        draft.rules.templateId,
        re.fallbackTemplateNames,
      );
      setPendingTemplateSwitch({ templateName, patch });
      return;
    }
    commitSave(patch);
  };

  return (
    <>
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <Text as="h2" size="base" weight="bold">
              {t.organizer.editFormatHeading}
            </Text>
          </CardHeader>
          <CardBody>
            <Stack gap={4}>
              {saveError && <Alert tone="danger">{saveError}</Alert>}
              <TournamentFormFields
                value={draft}
                ruleTemplates={ruleTemplates}
                scheduleContext={{ hideScheduleTiming: true }}
                disabled={isUpdating}
                onChange={(next) => {
                  const normalized: TournamentDraft = {
                    ...next,
                    sfvCategory: tournament.sfvCategory,
                    rules:
                      next.rules.templateId === tournament.rules.templateId
                        ? tournament.rules
                        : next.rules,
                  };
                  actions.onChangeDraft(normalized);
                }}
              />
            </Stack>
          </CardBody>
          <CardFooter>
            <Inline gap={2} justify="end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isUpdating}
                onClick={actions.onCancel}
              >
                {t.actions.cancel}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={isUpdating}
                disabled={!isValid || !isDirty || isUpdating}
              >
                {t.actions.save}
              </Button>
            </Inline>
          </CardFooter>
        </form>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingTemplateSwitch)}
        title={re.switchTemplateConfirmTitle}
        confirm={{
          label: t.actions.confirm,
          variant: 'primary',
          onConfirm: () => {
            if (!pendingTemplateSwitch) return;
            const { patch } = pendingTemplateSwitch;
            setPendingTemplateSwitch(null);
            commitSave(patch);
          },
        }}
        cancelLabel={t.actions.cancel}
        onClose={() => setPendingTemplateSwitch(null)}
      >
        <Text size="sm">
          {re.switchTemplateConfirmBody.replace(
            '{name}',
            pendingTemplateSwitch?.templateName ?? '',
          )}
        </Text>
      </ConfirmDialog>
    </>
  );
}
