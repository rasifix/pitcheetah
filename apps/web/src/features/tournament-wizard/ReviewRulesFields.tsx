import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
  createTournamentRulesFromTemplate,
  PLAYING_FORMATS,
  SFV_REGULATIONS_PDF_URL,
} from '@pitcheetah/shared/domain/regulations';
import type { PlayingFormat } from '@pitcheetah/shared/domain/types';
import { useRuleTemplates } from '../../api/queries';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Checkbox, Grid, Input, Select } from '../../components/ui';
import type { CreateTournamentInput } from '../../api/types';
import type { DraftUpdater } from './wizardTypes';

export function ReviewRulesFields({
  draft,
  onUpdateDraft,
  onSetFormat,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  onSetFormat: (format: PlayingFormat) => void;
}) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const updateDraft = onUpdateDraft;
  const setFormat = onSetFormat;
  const templatesQuery = useRuleTemplates('de');
  const templates = templatesQuery.data?.tournamentTemplates ?? [];
  const activeTemplate = templates.find(
    (tpl) => tpl.id === draft.rules.templateId,
  );
  const isOutdoorSfv =
    draft.rules.templateId === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR ||
    draft.playersOnPitch === 'SFV';

  return (
    <>
      <Grid columns={3} gap={3}>
        <Select
          size="sm"
          label={t.fields.rules}
          value={draft.rules.templateId}
          onChange={(e) => {
            const nextId = e.target.value;
            const tpl = templates.find((item) => item.id === nextId);
            updateDraft(
              'rules',
              tpl
                ? createTournamentRulesFromTemplate(tpl, draft.rules.customRules)
                : createDefaultTournamentRules(nextId),
            );
          }}
        >
          {templates.length > 0 ? (
            templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))
          ) : (
            Object.entries(re.fallbackTemplateNames).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))
          )}
        </Select>

        <Select
          size="sm"
          label={t.fields.playersOnPitch}
          value={draft.playersOnPitch}
          onChange={(e) => {
            const fmt = e.target.value as PlayingFormat;
            setFormat(fmt);
          }}
        >
          {PLAYING_FORMATS.map((fmt) => (
            <option key={fmt} value={fmt}>
              {fmt === 'SFV' ? 'SFV (Outdoor)' : fmt}
            </option>
          ))}
        </Select>

        <Input
          size="sm"
          label={t.fields.maxSquadSize}
          type="number"
          min={4}
          max={25}
          value={draft.maxSquadSize}
          onChange={(e) =>
            updateDraft(
              'maxSquadSize',
              Math.max(4, Number.parseInt(e.target.value, 10) || 9),
            )
          }
        />
      </Grid>
      {activeTemplate?.externalReference ? (
        <Alert tone="info">
          {activeTemplate.externalReference.notice
            ? `${activeTemplate.externalReference.notice} `
            : ''}
          <a
            href={activeTemplate.externalReference.url}
            target="_blank"
            rel="noreferrer"
          >
            <strong>{activeTemplate.externalReference.label} ↗</strong>
          </a>
        </Alert>
      ) : (
        isOutdoorSfv && (
          <Alert tone="info">
            {t.regulations.sfvOutdoorGeneralNotice}{' '}
            <a href={SFV_REGULATIONS_PDF_URL} target="_blank" rel="noreferrer">
              <strong>{t.regulations.sfvFormatLinkLabel} ↗</strong>
            </a>
          </Alert>
        )
      )}
      <Grid columns={3} gap={3}>
        <Checkbox
          label={t.fields.withReferee}
          checked={draft.withReferee}
          onChange={(e) => updateDraft('withReferee', e.target.checked)}
        />
        <Checkbox
          label={t.organizer.wizard.scoresPublicTitle}
          checked={draft.showScoresPublicly}
          onChange={(e) => updateDraft('showScoresPublicly', e.target.checked)}
        />
        <Checkbox
          label={t.organizer.wizard.playerListMandatoryTitle}
          checked={draft.playerListRequired}
          onChange={(e) => updateDraft('playerListRequired', e.target.checked)}
        />
      </Grid>
    </>
  );
}
