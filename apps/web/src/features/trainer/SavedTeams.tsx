import { useState } from 'react';
import type { FormEvent } from 'react';
import { ALL_SFV_CATEGORIES } from '@pitcheetah/shared/domain/sfv';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
} from '@pitcheetah/shared/domain/validation';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import { useCreateTrainerTeam } from '../../api/queries';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
import { useI18n } from '../../i18n/I18nContext';
import {
  Accordion,
  Alert,
  Button,
  EmptyState,
  Inline,
  Input,
  Modal,
  Select,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import type { TrainerTeam, AuthUserDto } from '../../api/types';
import { MasterSquadEditor } from './MasterSquadEditor';

export function SavedTeams({
  user,
  trainerTeams,
  active,
}: {
  user: AuthUserDto;
  trainerTeams: TrainerTeam[];
  active: boolean;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const createTeam = useCreateTrainerTeam();
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);

  // Create team modal state
  const [newTeamOpen, setNewTeamOpen] = useState(false);
  const [newClubName, setNewClubName] = useState('');
  const [newTeamSuffix, setNewTeamSuffix] = useState('');
  const [newTeamCategory, setNewTeamCategory] = useState<SfvCategory | ''>('');
  const handleOpenNewTeam = () => {
    createTeam.reset();
    setNewClubName(user?.defaultClubName ?? '');
    setNewTeamSuffix('');
    setNewTeamCategory('');
    setNewTeamOpen(true);
  };

  const canCreateTeam = Boolean(
    isValidClubOrTeamName(newClubName, FIELD_MAX_LENGTH.clubName) &&
      (!newTeamSuffix.trim() ||
        isValidClubOrTeamName(newTeamSuffix, FIELD_MAX_LENGTH.teamSuffix)) &&
      newTeamCategory,
  );

  const handleCreateTeam = (e: FormEvent) => {
    e.preventDefault();
    if (createTeam.isPending || !canCreateTeam || !newTeamCategory) return;
    createTeam.mutate({
      clubName: newClubName.trim(),
      teamSuffix: newTeamSuffix.trim() || undefined,
      sfvCategory: newTeamCategory,
    }, { onSuccess: (created) => {
      setExpandedTeamId(created.id);
      setNewTeamOpen(false);
      notifySuccess(t.common.changesSaved);
    } });
  };

  if (!active) return null;
  return (
    <>
      <Stack gap={4}>
        <Inline justify="between" wrap gap={3}>
          <Text as="h2" size="lg" weight="bold">
            {t.trainerWorkspace.myTeamsHeading}
          </Text>
          <Button variant="primary" size="sm" onClick={handleOpenNewTeam}>
            {t.trainerWorkspace.addTeamBtn}
          </Button>
        </Inline>

        {trainerTeams.length === 0 ? (
          <EmptyState
            title={t.trainerWorkspace.noTeamsTitle}
            description={t.trainerWorkspace.noTeamsDesc}
            action={
              <Button variant="primary" onClick={handleOpenNewTeam}>
                {t.trainerWorkspace.addTeamBtn}
              </Button>
            }
          />
        ) : (
          <Accordion>
            {trainerTeams.map((tm) => (
              <MasterSquadEditor
                key={tm.id}
                tm={tm}
                isOpen={expandedTeamId === tm.id}
                setExpandedTeamId={setExpandedTeamId}
              />
            ))}
          </Accordion>
        )}
      </Stack>
      <Modal busy={createTeam.isPending}
        open={newTeamOpen}
        title={t.trainerWorkspace.createTeamTitle}
        closeLabel={t.actions.close}
        onClose={() => setNewTeamOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={createTeam.isPending}
              onClick={() => setNewTeamOpen(false)}
            >
              {t.actions.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={createTeam.isPending} disabled={!canCreateTeam}
              onClick={(e) => {
                e.preventDefault();
                void handleCreateTeam(e);
              }}
            >
              {t.trainerWorkspace.saveTeamBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateTeam}>
          {createTeam.error && <Alert tone="danger">{createTeam.error.message}</Alert>}
          <Stack gap={3}>
            <SwissClubAutocomplete
              label={t.fields.club}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={newClubName}
              onChange={setNewClubName}
              onSelect={(club: SwissClub) => setNewClubName(club.name)}
              optionLabel={(club) =>
                t.club.suggestionDetails
                  .replace('{number}', club.sfvClubNumber)
                  .replace(
                    '{association}',
                    t.regionalAssociations[club.regionalAssociation],
                  )
              }
              placeholder="FC Belp"
              required
            />
            <Input
              label={t.fields.teamSuffix}
              maxLength={FIELD_MAX_LENGTH.teamSuffix}
              value={newTeamSuffix}
              onChange={(e) => setNewTeamSuffix(e.target.value)}
              placeholder={t.fields.teamSuffixPlaceholder}
            />
            <Select
              label={t.fields.sfvCategory}
              value={newTeamCategory}
              onChange={(e) =>
                setNewTeamCategory(e.target.value as SfvCategory | '')
              }
              required
            >
              <option value="">{t.trainerWorkspace.categoryPlaceholder}</option>
              {ALL_SFV_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </Select>
          </Stack>
        </form>
      </Modal>
    </>
  );
}
