import type { PlayingMode } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Checkbox, Grid, Input, Select } from '../../components/ui';
import type { WizardModel } from './useTournamentWizard';
import { TEAM_PRESETS } from './presets';
import { FIELD_PRESETS } from './presets';

export function ReviewScheduleFields({
  model,
}: {
  model: Pick<
    WizardModel,
    | 'draft'
    | 'updateDraft'
    | 'validGroupCounts'
    | 'validModes'
    | 'formatDistribution'
  >;
}) {
  const { t, s2 } = useI18n();
  const w = s2.organizer.wizard;
  const {
    draft,
    updateDraft,
    validGroupCounts,
    validModes,
    formatDistribution,
  } = model;
  return (
    <>
      {' '}
      {/* Teams, Groups, Fields */}
      <Grid columns={3} gap={3}>
        <Select
          size="sm"
          label={w.stepLabels.teams}
          value={draft.maxTeams}
          onChange={(e) =>
            updateDraft('maxTeams', Number.parseInt(e.target.value, 10) || 6)
          }
        >
          {TEAM_PRESETS.map((n) => (
            <option key={n} value={n}>
              {n} {w.teamsCountUnit}
            </option>
          ))}
        </Select>

        <Select
          size="sm"
          label={w.stepLabels.groups}
          value={draft.groupCount}
          disabled={validGroupCounts.length <= 1}
          onChange={(e) =>
            updateDraft('groupCount', Number.parseInt(e.target.value, 10) || 1)
          }
        >
          {validGroupCounts.map((g) => (
            <option key={g} value={g}>
              {g} {g === 1 ? t.common.group : w.groupsCountUnit} (
              {formatDistribution(draft.maxTeams, g)})
            </option>
          ))}
        </Select>

        <Select
          size="sm"
          label={w.stepLabels.fields}
          value={draft.fieldCount}
          onChange={(e) =>
            updateDraft('fieldCount', Number.parseInt(e.target.value, 10) || 1)
          }
        >
          {FIELD_PRESETS.map((f) => (
            <option key={f} value={f}>
              {f} {f === 1 ? t.common.field : w.fieldsCountUnit}
            </option>
          ))}
        </Select>
      </Grid>
      {/* Playing Mode, Play Time & Pause */}
      <Grid columns={3} gap={3}>
        <Select
          size="sm"
          label={w.stepLabels.mode}
          value={draft.playingMode}
          onChange={(e) =>
            updateDraft('playingMode', e.target.value as PlayingMode)
          }
        >
          {validModes.map((m) => (
            <option key={m} value={m}>
              {s2.organizer.modes[m]}
            </option>
          ))}
        </Select>

        <Input
          size="sm"
          label={`${w.stepLabels.playTime} (Min.)`}
          type="number"
          min={5}
          max={45}
          value={draft.playTimeMinutes}
          onChange={(e) =>
            updateDraft(
              'playTimeMinutes',
              Math.max(5, Number.parseInt(e.target.value, 10) || 10),
            )
          }
        />

        <Input
          size="sm"
          label={`${w.stepLabels.pause} (Min.)`}
          type="number"
          min={0}
          max={15}
          value={draft.pauseMinutes}
          onChange={(e) =>
            updateDraft(
              'pauseMinutes',
              Math.max(0, Number.parseInt(e.target.value, 10) || 0),
            )
          }
        />
      </Grid>
      {draft.groupCount === 2 && draft.playingMode === 'GROUP_AND_KNOCKOUT' && (
        <Checkbox
          label={s2.organizer.includeLowerPlacement}
          checked={draft.includeLowerPlacementGames}
          onChange={(e) =>
            updateDraft('includeLowerPlacementGames', e.target.checked)
          }
        />
      )}
    </>
  );
}
