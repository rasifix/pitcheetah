import type { PlayingMode } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Checkbox, Grid, Input, Select } from '../../components/ui';
import type { CreateTournamentInput } from '../../api/types';
import type { DraftUpdater } from './wizardTypes';
import { TEAM_PRESETS } from './presets';
import { FIELD_PRESETS } from './presets';

export function ReviewScheduleFields({
  draft,
  onUpdateDraft,
  validGroupCounts,
  validModes,
  formatDistribution,
}: {
  draft: CreateTournamentInput;
  onUpdateDraft: DraftUpdater;
  validGroupCounts: number[];
  validModes: PlayingMode[];
  formatDistribution: (teams: number, groups: number) => string;
}) {
  const { t } = useI18n();
  const updateDraft = onUpdateDraft;
  return (
    <>
      {' '}
      {/* Teams, Groups, Fields */}
      <Grid columns={3} gap={3}>
        <Select
          size="sm"
          label={t.fields.maxTeams}
          value={draft.maxTeams}
          onChange={(e) =>
            updateDraft('maxTeams', Number.parseInt(e.target.value, 10) || 6)
          }
        >
          {TEAM_PRESETS.map((n) => (
            <option key={n} value={n}>
              {n} {t.fields.teams}
            </option>
          ))}
        </Select>

        <Select
          size="sm"
          label={t.fields.groupCount}
          value={draft.groupCount}
          disabled={validGroupCounts.length <= 1}
          onChange={(e) =>
            updateDraft('groupCount', Number.parseInt(e.target.value, 10) || 1)
          }
        >
          {validGroupCounts.map((g) => (
            <option key={g} value={g}>
              {g} {g === 1 ? t.fields.group : t.fields.groups} (
              {formatDistribution(draft.maxTeams, g)})
            </option>
          ))}
        </Select>

        <Select
          size="sm"
          label={t.fields.fieldCount}
          value={draft.fieldCount}
          onChange={(e) =>
            updateDraft('fieldCount', Number.parseInt(e.target.value, 10) || 1)
          }
        >
          {FIELD_PRESETS.map((f) => (
            <option key={f} value={f}>
              {f} {f === 1 ? t.fields.field : t.fields.fields}
            </option>
          ))}
        </Select>
      </Grid>
      {/* Playing Mode, Play Time & Pause */}
      <Grid columns={3} gap={3}>
        <Select
          size="sm"
          label={t.fields.playingMode}
          value={draft.playingMode}
          onChange={(e) =>
            updateDraft('playingMode', e.target.value as PlayingMode)
          }
        >
          {validModes.map((m) => (
            <option key={m} value={m}>
              {t.playingModes[m]}
            </option>
          ))}
        </Select>

        <Input
          size="sm"
          label={t.fields.playTimeMinutes}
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
          label={t.fields.pauseMinutes}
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
          label={t.organizer.includeLowerPlacement}
          checked={draft.includeLowerPlacementGames}
          onChange={(e) =>
            updateDraft('includeLowerPlacementGames', e.target.checked)
          }
        />
      )}
    </>
  );
}
