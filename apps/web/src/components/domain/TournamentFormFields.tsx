import {
  BUILTIN_TEMPLATE_IDS,
  PLAYING_FORMATS,
  SFV_REGULATIONS_PDF_URL,
} from '@pitcheetah/shared/domain/regulations';
import {
  getValidGroupCounts,
  getValidPlayingModes,
  hasTournamentTimeOverlap,
  STRENGTH_LEVELS,
  toggleStrengthLevel,
} from '@pitcheetah/shared/domain/sfv';
import type {
  PlayingFormat,
  PlayingMode,
  Tournament,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Checkbox,
  Grid,
  Inline,
  Input,
  Select,
  Stack,
  Text,
} from '../ui';
import {
  applyPlayingFormatChange,
  applyRuleTemplateChange,
  applyTournamentFieldChange,
} from './tournamentFormModel';
import { TournamentTimingFields } from './TournamentTimingFields';
import type {
  TournamentDraft,
  TournamentFormFieldsProps,
} from './tournamentFormTypes';

export { createDefaultTournamentDraft } from './tournamentFormModel';
export type {
  TournamentDraft,
  TournamentFormFieldsProps,
  TournamentScheduleContext,
} from './tournamentFormTypes';

export function TournamentFormFields({
  value,
  onChange,
  ruleTemplates = [],
  scheduleContext,
  disabled = false,
}: TournamentFormFieldsProps) {
  const {
    existingTournaments = [],
    excludeTournamentId,
    hideScheduleTiming = false,
  } = scheduleContext ?? {};
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const validGroupCounts = getValidGroupCounts(value.maxTeams);
  const validModes = getValidPlayingModes(value.groupCount);
  const overlaps =
    !hideScheduleTiming &&
    hasTournamentTimeOverlap(
      existingTournaments as Tournament[],
      value,
      excludeTournamentId,
    );

  const setField = <K extends keyof TournamentDraft>(
    key: K,
    val: TournamentDraft[K],
  ) => onChange(applyTournamentFieldChange(value, key, val));

  return (
    <Stack gap={4}>
      <Stack gap={1}>
        <Text size="xs" weight="semibold" tone="muted">
          {t.organizer.sfvCategoryLabel}
        </Text>
        <Text size="base" weight="bold">
          {t.categories[value.sfvCategory]}
        </Text>
        <Text size="xs" tone="subtle">
          {t.organizer.sfvCategoryFixedHint}
        </Text>
      </Stack>

      <Stack gap={2}>
        <Text size="xs" weight="semibold" tone="muted">
          {t.fields.strengthLevel}
        </Text>
        <Inline gap={3} wrap>
          {STRENGTH_LEVELS.map((lvl) => (
            <Checkbox
              key={lvl}
              label={t.strengthLevels[lvl]}
              checked={value.strengthLevels.includes(lvl)}
              disabled={disabled}
              onChange={() =>
                setField(
                  'strengthLevels',
                  toggleStrengthLevel(value.strengthLevels, lvl),
                )
              }
            />
          ))}
        </Inline>
      </Stack>

      <TournamentTimingFields
        value={value}
        scheduleContext={scheduleContext}
        overlaps={overlaps}
        disabled={disabled}
        onFieldChange={setField}
      />

      <Grid columns={3} gap={3}>
        <Input
          label={t.fields.maxTeams}
          type="number"
          min={3}
          max={32}
          value={value.maxTeams}
          disabled={disabled}
          onChange={(e) =>
            setField('maxTeams', Math.max(3, Number.parseInt(e.target.value, 10) || 4))
          }
        />
        <Select
          label={t.fields.groupCount}
          value={String(value.groupCount)}
          disabled={disabled}
          onChange={(e) => setField('groupCount', Number.parseInt(e.target.value, 10))}
        >
          {validGroupCounts.map((g) => (
            <option key={g} value={String(g)}>
              {g}
            </option>
          ))}
        </Select>
        <Input
          label={t.fields.fieldCount}
          type="number"
          min={1}
          max={8}
          value={value.fieldCount}
          disabled={disabled}
          onChange={(e) =>
            setField('fieldCount', Math.max(1, Number.parseInt(e.target.value, 10) || 1))
          }
        />
      </Grid>

      <Grid columns={3} gap={3}>
        <Select
          label={t.fields.playersOnPitch}
          value={value.playersOnPitch}
          disabled={disabled}
          onChange={(e) =>
            onChange(
              applyPlayingFormatChange(
                value,
                e.target.value as PlayingFormat,
                ruleTemplates,
              ),
            )
          }
        >
          {PLAYING_FORMATS.map((fmt) => (
            <option key={fmt} value={fmt}>
              {fmt === 'SFV' ? t.regulations.sfvFormatDesc : fmt}
            </option>
          ))}
        </Select>
        <Input
          label={t.fields.maxSquadSize}
          type="number"
          min={4}
          max={25}
          value={value.maxSquadSize}
          disabled={disabled}
          onChange={(e) =>
            setField('maxSquadSize', Math.max(4, Number.parseInt(e.target.value, 10) || 7))
          }
        />
        <Select
          label={t.organizer.rulePreset}
          value={value.rules.templateId}
          disabled={disabled}
          onChange={(e) =>
            onChange(applyRuleTemplateChange(value, e.target.value, ruleTemplates))
          }
        >
          {ruleTemplates.length > 0
            ? ruleTemplates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))
            : Object.entries(re.fallbackTemplateNames).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
        </Select>
      </Grid>

      {(value.rules.templateId === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR ||
        value.playersOnPitch === 'SFV') && (
        <Alert tone="info">
          {t.regulations.sfvOutdoorGeneralNotice}{' '}
          <a href={SFV_REGULATIONS_PDF_URL} target="_blank" rel="noreferrer">
            <strong>{t.regulations.sfvFormatLinkLabel} ↗</strong>
          </a>
        </Alert>
      )}

      <Grid columns={3} gap={3}>
        <Select
          label={t.fields.playingMode}
          value={value.playingMode}
          disabled={disabled}
          onChange={(e) => setField('playingMode', e.target.value as PlayingMode)}
        >
          {validModes.map((mode) => (
            <option key={mode} value={mode}>
              {t.playingModes[mode]}
            </option>
          ))}
        </Select>
        <Input
          label={t.fields.playTimeMinutes}
          type="number"
          min={5}
          max={45}
          value={value.playTimeMinutes}
          disabled={disabled}
          onChange={(e) =>
            setField('playTimeMinutes', Math.max(5, Number.parseInt(e.target.value, 10) || 10))
          }
        />
        <Input
          label={t.fields.pauseMinutes}
          type="number"
          min={0}
          max={15}
          value={value.pauseMinutes}
          disabled={disabled}
          onChange={(e) =>
            setField('pauseMinutes', Math.max(0, Number.parseInt(e.target.value, 10) || 2))
          }
        />
      </Grid>

      <Stack gap={2}>
        <Checkbox
          label={t.organizer.withRefereeLabel}
          checked={value.withReferee}
          disabled={disabled}
          onChange={(e) => setField('withReferee', e.target.checked)}
        />
        {value.groupCount === 2 && value.playingMode === 'GROUP_AND_KNOCKOUT' && (
          <Checkbox
            label={t.organizer.includeLowerPlacement}
            checked={value.includeLowerPlacementGames}
            disabled={disabled}
            onChange={(e) =>
              setField('includeLowerPlacementGames', e.target.checked)
            }
          />
        )}
        <Checkbox
          label={t.fields.showScoresPublicly}
          checked={value.showScoresPublicly}
          disabled={disabled}
          onChange={(e) => setField('showScoresPublicly', e.target.checked)}
        />
        <Checkbox
          label={t.fields.playerList}
          checked={value.playerListRequired}
          disabled={disabled}
          onChange={(e) => setField('playerListRequired', e.target.checked)}
        />
      </Stack>
    </Stack>
  );
}
