import {
  getRulePresetForCategory,
  resolveBackPassMode,
  RULE_PRESETS,
  SFV_REGULATIONS_PDF_URL,
} from '@pitcheetah/shared/domain/regulations';
import type {
  BackPassMode,
  CornerKickRule,
  RulePresetId,
  TournamentRules,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Grid,
  Input,
  Select,
  Stack,
  Text,
} from '../../components/ui';
import type { Management } from './useTournamentManagement';

export function TournamentRulesCard({
  tournament,
  updateTournament,
  handleApiError,
}: Pick<Management, 'tournament' | 'updateTournament' | 'handleApiError'>) {
  const { t } = useI18n();
  const updateRules = (patch: Partial<TournamentRules>) => {
    updateTournament.mutate(
      {
        tournamentId: tournament.id,
        patch: { rules: { ...tournament.rules, ...patch } },
      },
      { onError: handleApiError },
    );
  };

  return (
    <Card>
      <CardHeader>
        <Text as="h2" size="base" weight="bold">
          {t.regulations.sectionCategoryRules}
        </Text>
      </CardHeader>
      <CardBody>
        <Stack gap={4}>
          <Checkbox
            label={t.fields.showScoresPublicly}
            checked={tournament.showScoresPublicly}
            disabled={updateTournament.isPending}
            onChange={(e) =>
              updateTournament.mutate(
                {
                  tournamentId: tournament.id,
                  patch: { showScoresPublicly: e.target.checked },
                },
                { onError: handleApiError },
              )
            }
          />

          <Grid columns={2} gap={3}>
            <Select
              label={t.regulations.ruleLabels.preset}
              value={tournament.rules.presetId}
              disabled={updateTournament.isPending}
              onChange={(e) => {
                const preset = e.target.value as RulePresetId;
                updateTournament.mutate(
                  {
                    tournamentId: tournament.id,
                    patch: {
                      rules: getRulePresetForCategory(
                        preset,
                        tournament.sfvCategory,
                      ),
                    },
                  },
                  { onError: handleApiError },
                );
              }}
            >
              <option value="SFV_INDOOR_FUTSAL">
                {t.regulations.ruleValues.SFV_INDOOR_FUTSAL}
              </option>
              <option value="SFV_INDOOR_HALL">
                {t.regulations.ruleValues.SFV_INDOOR_HALL}
              </option>
              <option value="SFV_OUTDOOR">
                {t.regulations.ruleValues.SFV_OUTDOOR}
              </option>
              <option value="KINDERFUSSBALL">
                {t.regulations.ruleValues.KINDERFUSSBALL}
              </option>
            </Select>

            <Input
              label={`${t.regulations.ruleLabels.forfeit} ${t.organizer.forfeitWinnerGoalsSuffix}`}
              type="number"
              min={1}
              max={10}
              disabled={updateTournament.isPending}
              value={tournament.rules.forfeitScore.winner}
              onChange={(e) =>
                updateRules({
                  forfeitScore: {
                    winner: Math.max(
                      1,
                      Number.parseInt(e.target.value, 10) || 1,
                    ),
                    loser: 0,
                  },
                })
              }
            />
          </Grid>

          {tournament.rules.presetId === 'SFV_OUTDOOR' ? (
            <Alert tone="info">
              {t.regulations.ruleValues.SFV_OUTDOOR_GENERAL_NOTICE}{' '}
              <a
                href={SFV_REGULATIONS_PDF_URL}
                target="_blank"
                rel="noreferrer"
              >
                <strong>{t.regulations.ruleLabels.sfvFormatLinkLabel} ↗</strong>
              </a>
            </Alert>
          ) : (
            <>
              <Grid columns={2} gap={3}>
                <Select
                  label={t.regulations.ruleLabels.freeKicks}
                  value={tournament.rules.freeKicks}
                  disabled={updateTournament.isPending}
                  onChange={(e) =>
                    updateRules({
                      freeKicks: e.target.value as TournamentRules['freeKicks'],
                    })
                  }
                >
                  <option value="DIRECT_EXCEPT_BACKPASS">
                    {t.regulations.ruleValues.DIRECT_EXCEPT_BACKPASS}
                  </option>
                  <option value="ALL_INDIRECT">
                    {t.regulations.ruleValues.ALL_INDIRECT}
                  </option>
                </Select>

                <Input
                  label={`${t.regulations.ruleLabels.restartDistance} (m)`}
                  type="number"
                  min={0}
                  max={15}
                  step={1}
                  disabled={updateTournament.isPending}
                  value={
                    tournament.rules.restartDistanceMeters ??
                    RULE_PRESETS[tournament.rules.presetId].restartDistanceMeters ??
                    5
                  }
                  onChange={(e) => {
                    const parsed = Number.parseFloat(e.target.value);
                    if (!Number.isNaN(parsed)) {
                      updateRules({
                        restartDistanceMeters: Math.min(15, Math.max(0, parsed)),
                      });
                    }
                  }}
                />

                <Select
                  label={t.regulations.ruleLabels.sidelines}
                  value={tournament.rules.sidelines}
                  disabled={updateTournament.isPending}
                  onChange={(e) =>
                    updateRules({
                      sidelines: e.target.value as TournamentRules['sidelines'],
                    })
                  }
                >
                  <option value="KICK_IN">
                    {t.regulations.ruleValues.KICK_IN}
                  </option>
                  <option value="THROW_IN">
                    {t.regulations.ruleValues.THROW_IN}
                  </option>
                  <option value="DRIBBLE_IN">
                    {t.regulations.ruleValues.DRIBBLE_IN}
                  </option>
                  <option value="BOARDS_NO_OUT">
                    {t.regulations.ruleValues.BOARDS_NO_OUT}
                  </option>
                </Select>

                <Select
                  label={t.regulations.ruleLabels.cornerKick}
                  value={
                    tournament.rules.cornerKick ??
                    RULE_PRESETS[tournament.rules.presetId].cornerKick ??
                    'INDIRECT_KICK'
                  }
                  disabled={updateTournament.isPending}
                  onChange={(e) =>
                    updateRules({
                      cornerKick: e.target.value as CornerKickRule,
                    })
                  }
                >
                  <option value="INDIRECT_KICK">
                    {t.regulations.ruleValues.CORNER_INDIRECT_KICK}
                  </option>
                  <option value="DIRECT_KICK">
                    {t.regulations.ruleValues.CORNER_DIRECT_KICK}
                  </option>
                </Select>

                <Select
                  label={t.regulations.ruleLabels.backPass}
                  value={resolveBackPassMode(tournament.rules)}
                  disabled={updateTournament.isPending}
                  onChange={(e) => {
                    const backPassMode = e.target.value as BackPassMode;
                    updateRules({
                      backPassMode,
                      backPassRule: backPassMode !== 'NONE',
                    });
                  }}
                >
                  <option value="NONE">
                    {t.regulations.ruleValues.BACKPASS_NONE}
                  </option>
                  <option value="STANDARD">
                    {t.regulations.ruleValues.BACKPASS_STANDARD}
                  </option>
                  <option value="FUTSAL">
                    {t.regulations.ruleValues.BACKPASS_FUTSAL}
                  </option>
                </Select>

                <Select
                  label={t.regulations.ruleLabels.ceilingHit}
                  value={tournament.rules.ceilingHit}
                  disabled={updateTournament.isPending}
                  onChange={(e) =>
                    updateRules({
                      ceilingHit: e.target
                        .value as TournamentRules['ceilingHit'],
                    })
                  }
                >
                  <option value="KICK_IN_NEAREST_SIDELINE">
                    {t.regulations.ruleValues.KICK_IN_NEAREST_SIDELINE}
                  </option>
                  <option value="INDIRECT_FREE_KICK_HALFWAY">
                    {t.regulations.ruleValues.INDIRECT_FREE_KICK_HALFWAY}
                  </option>
                  <option value="INDIRECT_FREE_KICK">
                    {t.regulations.ruleValues.INDIRECT_FREE_KICK}
                  </option>
                  <option value="NOT_APPLICABLE">
                    {t.regulations.ruleValues.NOT_APPLICABLE}
                  </option>
                </Select>
              </Grid>

              <Grid columns={2} gap={3}>
                <Checkbox
                  label={t.regulations.ruleLabels.offside}
                  checked={tournament.rules.offside}
                  disabled={updateTournament.isPending}
                  onChange={(e) => updateRules({ offside: e.target.checked })}
                />
                <Checkbox
                  label={`${t.regulations.ruleLabels.slidingTackles}: ${t.regulations.ruleValues.ALLOWED}`}
                  checked={tournament.rules.slidingTackles === 'ALLOWED'}
                  disabled={updateTournament.isPending}
                  onChange={(e) =>
                    updateRules({
                      slidingTackles: e.target.checked
                        ? 'ALLOWED'
                        : 'FORBIDDEN',
                    })
                  }
                />
              </Grid>
            </>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
