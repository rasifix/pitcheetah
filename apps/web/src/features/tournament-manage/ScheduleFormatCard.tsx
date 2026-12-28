import { useState } from 'react';
import { resolveTournamentRules } from '@pitcheetah/shared/domain/regulations';
import type { TournamentRuleTemplate } from '@pitcheetah/shared/domain/types';
import type { CreateTournamentInput } from '../../api/types';
import { useI18n } from '../../i18n/I18nContext';
import { formatStrengthLevels } from '../../components/domain/formatHelpers';
import { TournamentFormFields } from '../../components/domain/TournamentFormFields';
import {
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';

type FormatPatch = Omit<CreateTournamentInput, 'date' | 'startTime'>;

export function ScheduleFormatCard({
  tournament,
  updateTournament,
  handleApiError,
  ruleTemplates = [],
}: Pick<
  Management,
  'tournament' | 'updateTournament' | 'handleApiError'
> & { ruleTemplates?: TournamentRuleTemplate[] }) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const [customNameDraft, setCustomNameDraft] = useState<string | null>(null);
  const [pendingTemplateSwitch, setPendingTemplateSwitch] = useState<{
    templateName: string;
    patch: FormatPatch;
  } | null>(null);
  const displayedCustomName = customNameDraft ?? tournament.customName;

  const activeTemplate = ruleTemplates.find(
    (tpl) => tpl.id === tournament.rules.templateId,
  );
  const resolved = resolveTournamentRules(
    tournament.rules,
    activeTemplate,
    tournament.sfvCategory,
  );
  const hasTemplateOverrides =
    tournament.rules.overrides.length > 0 || resolved.forfeitScoreOverridden;

  return (
    <>
      <Card>
        <CardHeader>
          <Text as="h2" size="base" weight="bold">
            {t.organizer.editFormatHeading}
          </Text>
        </CardHeader>
        <CardBody>
          <TournamentFormFields
            value={{
              customName: displayedCustomName,
              sfvCategory: tournament.sfvCategory,
              strengthLevels: tournament.strengthLevels,
              date: tournament.date,
              startTime: tournament.startTime,
              maxTeams: tournament.maxTeams,
              groupCount: tournament.groupCount,
              fieldCount: tournament.fieldCount,
              playersOnPitch: tournament.playersOnPitch,
              maxSquadSize: tournament.maxSquadSize,
              withReferee: tournament.withReferee,
              entryFeeChf: tournament.entryFeeChf,
              playingMode: tournament.playingMode,
              includeLowerPlacementGames: tournament.includeLowerPlacementGames,
              playTimeMinutes: tournament.playTimeMinutes,
              pauseMinutes: tournament.pauseMinutes,
              tiebreakers: tournament.tiebreakers,
              showScoresPublicly: tournament.showScoresPublicly,
              playerListRequired: tournament.playerListRequired,
              rules: tournament.rules,
            }}
            ruleTemplates={ruleTemplates}
            hideScheduleTiming
            onChange={(next) => {
              const nameChanged = next.customName !== displayedCustomName;
              if (nameChanged) {
                setCustomNameDraft(next.customName);
              }
              const defaultName = `${t.categories[next.sfvCategory]} · ${formatStrengthLevels(next.strengthLevels, t.strengthLevels)}`;
              const resolvedCustomName = next.customName.trim() || defaultName;
              if (nameChanged && resolvedCustomName === tournament.customName) {
                return;
              }
              const { date: _date, startTime: _startTime, ...rest } = next;
              const patch: FormatPatch = {
                ...rest,
                customName: resolvedCustomName,
              };
              const templateChanged =
                next.rules.templateId !== tournament.rules.templateId;
              if (templateChanged && hasTemplateOverrides) {
                const nextTpl = ruleTemplates.find(
                  (tpl) => tpl.id === next.rules.templateId,
                );
                const templateName =
                  nextTpl?.name ??
                  re.fallbackTemplateNames[next.rules.templateId] ??
                  next.rules.templateId;
                setPendingTemplateSwitch({ templateName, patch });
                return;
              }
              updateTournament.mutate(
                { tournamentId: tournament.id, patch },
                { onError: handleApiError },
              );
            }}
          />
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingTemplateSwitch)}
        title={re.switchTemplateConfirmTitle}
        confirmLabel={t.actions.confirm}
        cancelLabel={t.actions.cancel}
        confirmVariant="primary"
        onClose={() => setPendingTemplateSwitch(null)}
        onConfirm={() => {
          if (!pendingTemplateSwitch) return;
          updateTournament.mutate(
            { tournamentId: tournament.id, patch: pendingTemplateSwitch.patch },
            { onError: handleApiError },
          );
          setPendingTemplateSwitch(null);
        }}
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
