import {
  getRulePresetForCategory,
  PLAYING_FORMATS,
  SFV_REGULATIONS_PDF_URL,
} from '@pitcheetah/shared/domain/regulations';
import type {
  PlayingFormat,
  RulePresetId,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Alert, Checkbox, Grid, Input, Select } from '../../components/ui';
import type { WizardModel } from './useTournamentWizard';

export function ReviewRulesFields({
  model,
}: {
  model: Pick<WizardModel, 'draft' | 'updateDraft' | 'setFormat'>;
}) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const { draft, updateDraft, setFormat } = model;
  const isOutdoorSfv =
    draft.rules.presetId === 'SFV_OUTDOOR' || draft.playersOnPitch === 'SFV';

  return (
    <>
      {' '}
      {/* Ruleset, Playing Format & Max Squad Size */}
      <Grid columns={3} gap={3}>
        <Select
          size="sm"
          label={w.stepLabels.rules}
          value={draft.rules.presetId}
          onChange={(e) =>
            updateDraft(
              'rules',
              getRulePresetForCategory(
                e.target.value as RulePresetId,
                draft.sfvCategory,
              ),
            )
          }
        >
          {(
            [
              'SFV_INDOOR_FUTSAL',
              'SFV_INDOOR_HALL',
              'SFV_OUTDOOR',
              'KINDERFUSSBALL',
            ] as RulePresetId[]
          ).map((presetId) => (
            <option key={presetId} value={presetId}>
              {t.regulations.ruleValues[presetId]}
            </option>
          ))}
        </Select>

        <Select
          size="sm"
          label={s2.organizer.playersOnPitch}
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
          label={s2.organizer.maxSquadSize}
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
      {isOutdoorSfv && (
        <Alert tone="info">
          {t.regulations.ruleValues.SFV_OUTDOOR_GENERAL_NOTICE}{' '}
          <a href={SFV_REGULATIONS_PDF_URL} target="_blank" rel="noreferrer">
            <strong>{t.regulations.ruleLabels.sfvFormatLinkLabel} ↗</strong>
          </a>
        </Alert>
      )}
      {/* Default-Active Checkboxes: Referee, Public Scores, Player List */}
      <Grid columns={3} gap={3}>
        <Checkbox
          label={w.withRefereeTitle}
          checked={draft.withReferee}
          onChange={(e) => updateDraft('withReferee', e.target.checked)}
        />
        <Checkbox
          label={w.scoresPublicTitle}
          checked={draft.showScoresPublicly}
          onChange={(e) => updateDraft('showScoresPublicly', e.target.checked)}
        />
        <Checkbox
          label={w.playerListMandatoryTitle}
          checked={draft.playerListRequired}
          onChange={(e) => updateDraft('playerListRequired', e.target.checked)}
        />
      </Grid>
    </>
  );
}
