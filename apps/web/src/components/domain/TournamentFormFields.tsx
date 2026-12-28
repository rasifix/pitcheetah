import {
  BUILTIN_TEMPLATE_IDS,
  createDefaultTournamentRules,
  createTournamentRulesFromTemplate,
  PLAYING_FORMATS,
  SFV_REGULATIONS_PDF_URL,
} from '@pitcheetah/shared/domain/regulations';
import {
  getValidGroupCounts,
  getValidPlayingModes,
  hasTournamentTimeOverlap,
  SFV_JUNIOREN_CATEGORIES,
  SFV_JUNIORINNEN_CATEGORIES,
  STRENGTH_LEVELS,
  toggleStrengthLevel,
} from '@pitcheetah/shared/domain/sfv';
import type {
  PlayingFormat,
  PlayingMode,
  SfvCategory,
  Tournament,
  TournamentRuleTemplate,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import type { CreateTournamentInput } from '../../api/types';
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
import { formatStrengthLevels } from './formatHelpers';

export function createDefaultTournamentDraft(
  defaultDate: string,
  defaultEntryFeeChf: number | undefined = 120,
): CreateTournamentInput {
  return {
    customName: 'D7 2. Stärkeklasse',
    sfvCategory: 'JUNIOREN_D7',
    strengthLevels: ['LEVEL_2'],
    date: defaultDate,
    startTime: '09:00',
    maxTeams: 8,
    groupCount: 2,
    fieldCount: 2,
    playersOnPitch: '5v5',
    maxSquadSize: 9,
    withReferee: true,
    entryFeeChf: defaultEntryFeeChf,
    playingMode: 'GROUP_AND_KNOCKOUT_PLACEMENT',
    includeLowerPlacementGames: true,
    playTimeMinutes: 11,
    pauseMinutes: 2,
    tiebreakers: ['POINTS', 'GOAL_DIFFERENCE', 'GOALS_SCORED', 'HEAD_TO_HEAD'],
    showScoresPublicly: true,
    playerListRequired: true,
    rules: createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_INDOOR_FUTSAL),
  };
}

export interface TournamentFormFieldsProps {
  value: CreateTournamentInput;
  onChange: (next: CreateTournamentInput) => void;
  existingTournaments?: Array<
    Pick<
      Tournament,
      | 'id'
      | 'customName'
      | 'date'
      | 'startTime'
      | 'maxTeams'
      | 'groupCount'
      | 'fieldCount'
      | 'playingMode'
      | 'includeLowerPlacementGames'
      | 'playTimeMinutes'
      | 'pauseMinutes'
    >
  >;
  excludeTournamentId?: string;
  eventDays?: string[];
  minDate?: string;
  maxDate?: string;
  ruleTemplates?: TournamentRuleTemplate[];
  hideScheduleTiming?: boolean;
}

export function TournamentFormFields({
  value,
  onChange,
  existingTournaments = [],
  excludeTournamentId,
  eventDays,
  minDate,
  maxDate,
  ruleTemplates = [],
  hideScheduleTiming = false,
}: TournamentFormFieldsProps) {
  const { t } = useI18n();
  const re = t.organizer.rulesEditor;
  const templates = ruleTemplates;
  const validGroupCounts = getValidGroupCounts(value.maxTeams);
  const validModes = getValidPlayingModes(value.groupCount);
  const overlaps =
    !hideScheduleTiming &&
    hasTournamentTimeOverlap(
      existingTournaments as Tournament[],
      value,
      excludeTournamentId,
    );

  const setField = <K extends keyof CreateTournamentInput>(
    key: K,
    val: CreateTournamentInput[K],
  ) => {
    const next = { ...value, [key]: val };
    if (key === 'maxTeams') {
      const allowedGroups = getValidGroupCounts(Number(val));
      if (!allowedGroups.includes(next.groupCount)) {
        next.groupCount = allowedGroups[allowedGroups.length - 1] ?? 1;
      }
    }
    if (key === 'groupCount' || key === 'maxTeams') {
      const modes = getValidPlayingModes(next.groupCount);
      if (!modes.includes(next.playingMode)) {
        next.playingMode = modes[0];
      }
    }
    onChange(next);
  };

  return (
    <Stack gap={4}>
      <Grid columns={2} gap={3}>
        <Select
          label={t.organizer.sfvCategoryLabel}
          value={value.sfvCategory}
          onChange={(e) => setField('sfvCategory', e.target.value as SfvCategory)}
        >
          <optgroup label={t.organizer.wizard.categoryGroupJunioren}>
            {SFV_JUNIOREN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </optgroup>
          <optgroup label={t.organizer.wizard.categoryGroupJuniorinnen}>
            {SFV_JUNIORINNEN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </optgroup>
        </Select>

        <Input
          label={t.organizer.customName}
          value={value.customName}
          onChange={(e) => setField('customName', e.target.value)}
          placeholder={`${t.categories[value.sfvCategory]} · ${formatStrengthLevels(value.strengthLevels, t.strengthLevels)}`}
        />
      </Grid>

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

      <Grid columns={3} gap={3}>
        {!hideScheduleTiming &&
          (eventDays && eventDays.length > 0 ? (
            <Select
              label={t.fields.date}
              value={value.date}
              onChange={(e) => setField('date', e.target.value)}
            >
              <option value="">{t.organizer.dateUnscheduledOption}</option>
              {Array.from(
                new Set(
                  value.date && !eventDays.includes(value.date)
                    ? [...eventDays, value.date].sort()
                    : eventDays,
                ),
              ).map((d) => {
                const dt = new Date(`${d}T12:00:00Z`);
                const label = Number.isNaN(dt.getTime())
                  ? d
                  : new Intl.DateTimeFormat('de-CH', {
                      weekday: 'short',
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      timeZone: 'UTC',
                    }).format(dt);
                return (
                  <option key={d} value={d}>
                    {label}
                  </option>
                );
              })}
            </Select>
          ) : (
            <Input
              label={t.fields.date}
              type="date"
              min={minDate}
              max={maxDate}
              value={value.date}
              onChange={(e) => setField('date', e.target.value)}
            />
          ))}
        {!hideScheduleTiming && (
          <Input
            label={t.fields.startTime}
            type="time"
            value={value.startTime}
            onChange={(e) => setField('startTime', e.target.value)}
          />
        )}
        <Input
          label={t.fields.entryFee}
          type="number"
          min={0}
          step={5}
          value={value.entryFeeChf ?? ''}
          onChange={(e) => {
            const raw = e.target.value;
            setField(
              'entryFeeChf',
              raw === '' ? undefined : Math.max(0, Number.parseInt(raw, 10) || 0),
            );
          }}
          placeholder="120"
        />
      </Grid>

      {overlaps && <Alert tone="warning">{t.organizer.overlapWarning}</Alert>}

      <Grid columns={3} gap={3}>
        <Input
          label={t.fields.maxTeams}
          type="number"
          min={3}
          max={32}
          value={value.maxTeams}
          onChange={(e) =>
            setField('maxTeams', Math.max(3, Number.parseInt(e.target.value, 10) || 4))
          }
        />
        <Select
          label={t.fields.groupCount}
          value={String(value.groupCount)}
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
          onChange={(e) =>
            setField('fieldCount', Math.max(1, Number.parseInt(e.target.value, 10) || 1))
          }
        />
      </Grid>

      <Grid columns={3} gap={3}>
        <Select
          label={t.fields.playersOnPitch}
          value={value.playersOnPitch}
          onChange={(e) => {
            const fmt = e.target.value as PlayingFormat;
            const outdoorTpl = templates.find((tpl) => tpl.id === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR);
            const nextRules = fmt === 'SFV' && value.rules.templateId !== BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR
              ? (outdoorTpl ? createTournamentRulesFromTemplate(outdoorTpl, value.rules.customRules) : createDefaultTournamentRules(BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR))
              : value.rules;
            onChange({ ...value, playersOnPitch: fmt, rules: nextRules });
          }}
        >
          {PLAYING_FORMATS.map((fmt) => (
            <option key={fmt} value={fmt}>{fmt === 'SFV' ? t.regulations.sfvFormatDesc : fmt}</option>
          ))}
        </Select>
        <Input
          label={t.fields.maxSquadSize}
          type="number"
          min={4}
          max={25}
          value={value.maxSquadSize}
          onChange={(e) => setField('maxSquadSize', Math.max(4, Number.parseInt(e.target.value, 10) || 7))}
        />
        <Select
          label={t.organizer.rulePreset}
          value={value.rules.templateId}
          onChange={(e) => {
            const tpl = templates.find((item) => item.id === e.target.value);
            setField('rules', tpl ? createTournamentRulesFromTemplate(tpl, value.rules.customRules) : createDefaultTournamentRules(e.target.value));
          }}
        >
          {templates.length > 0
            ? templates.map((tpl) => <option key={tpl.id} value={tpl.id}>{tpl.name}</option>)
            : Object.entries(re.fallbackTemplateNames).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </Select>
      </Grid>

      {(value.rules.templateId === BUILTIN_TEMPLATE_IDS.SFV_OUTDOOR || value.playersOnPitch === 'SFV') && (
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
          onChange={(e) =>
            setField('pauseMinutes', Math.max(0, Number.parseInt(e.target.value, 10) || 2))
          }
        />
      </Grid>

      <Stack gap={2}>
        <Checkbox
          label={t.organizer.withRefereeLabel}
          checked={value.withReferee}
          onChange={(e) => setField('withReferee', e.target.checked)}
        />
        {value.groupCount === 2 && value.playingMode === 'GROUP_AND_KNOCKOUT' && (
          <Checkbox
            label={t.organizer.includeLowerPlacement}
            checked={value.includeLowerPlacementGames}
            onChange={(e) =>
              setField('includeLowerPlacementGames', e.target.checked)
            }
          />
        )}
        <Checkbox
          label={t.fields.showScoresPublicly}
          checked={value.showScoresPublicly}
          onChange={(e) => setField('showScoresPublicly', e.target.checked)}
        />
        <Checkbox
          label={t.fields.playerList}
          checked={value.playerListRequired}
          onChange={(e) => setField('playerListRequired', e.target.checked)}
        />
      </Stack>
    </Stack>
  );
}
