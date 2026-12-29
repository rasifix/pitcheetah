import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ALL_SFV_CATEGORIES,
  formatFullTeamName,
} from '@pitcheetah/shared/domain/sfv';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useDeleteTrainerTeam, useUpdateTrainerTeam } from '../../api/queries';
import { SwissClubAutocomplete } from '../../components/domain/SwissClubAutocomplete';
import { useI18n } from '../../i18n/I18nContext';
import {
  AccordionItem,
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  Inline,
  Input,
  Modal,
  Select,
  Stack,
  Text,
  useToast,
} from '../../components/ui';
import type { TrainerTeam } from '../../api/types';
import { MasterSquadTable } from './MasterSquadTable';
import { AddSquadPlayer } from './AddSquadPlayer';

export function MasterSquadEditor({
  tm,
  isOpen,
  setExpandedTeamId,
}: {
  tm: TrainerTeam;
  isOpen: boolean;
  setExpandedTeamId: (id: string | null) => void;
}) {
  const { t } = useI18n();
  const { notifySuccess } = useToast();
  const deleteTeam = useDeleteTrainerTeam();
  const updateTeam = useUpdateTrainerTeam();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingSquad, setEditingSquad] = useState(false);
  const [clubName, setClubName] = useState(tm.clubName);
  const [teamSuffix, setTeamSuffix] = useState(tm.teamSuffix ?? '');
  const [sfvCategory, setSfvCategory] = useState<SfvCategory>(tm.sfvCategory);

  const displayName = formatFullTeamName(tm.clubName, tm.teamSuffix);
  const openEditModal = () => {
    updateTeam.reset();
    setClubName(tm.clubName);
    setTeamSuffix(tm.teamSuffix ?? '');
    setSfvCategory(tm.sfvCategory);
    setEditOpen(true);
  };

  const canSaveEdit =
    isValidClubOrTeamName(clubName, FIELD_MAX_LENGTH.clubName) &&
    (!teamSuffix.trim() ||
      isValidClubOrTeamName(teamSuffix, FIELD_MAX_LENGTH.teamSuffix)) &&
    (clubName.trim() !== tm.clubName ||
      teamSuffix.trim() !== (tm.teamSuffix ?? '') ||
      sfvCategory !== tm.sfvCategory);

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSaveEdit || updateTeam.isPending) return;
    updateTeam.mutate(
      {
        teamId: tm.id,
        body: {
          clubName: clubName.trim(),
          teamSuffix: teamSuffix.trim(),
          sfvCategory,
        },
      },
      {
        onSuccess: () => {
          setEditOpen(false);
          notifySuccess(t.common.changesSaved);
        },
      },
    );
  };

  return (
    <AccordionItem
      open={isOpen}
      data-testid={`trainer-team-squad-${tm.id}`}
      onToggle={() => {
        if (isOpen) setEditingSquad(false);
        setExpandedTeamId(isOpen ? null : tm.id);
      }}
      header={
        <>
          <Text as="span" size="base" weight="bold">
            {displayName}
          </Text>
          <Badge tone="category">{t.categories[tm.sfvCategory]}</Badge>
          <Badge tone={isOpen ? 'primary' : 'neutral'}>
            {t.trainerWorkspace.squadCountBadge.replace('{count}', String(tm.players.length))}
          </Badge>
        </>
      }
    >
      <Stack gap={4}>
        <Inline justify="between" wrap gap={2}>
          <Text size="sm" weight="bold">
            {displayName} — {t.fields.masterSquad}
          </Text>
          <Inline gap={2} wrap>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditingSquad((prev) => !prev)}
            >
              {editingSquad
                ? t.organizer.doneEditingBtn
                : t.trainerWorkspace.editSquadBtn}
            </Button>
            <Button variant="secondary" size="sm" onClick={openEditModal}>
              {t.trainerWorkspace.editTeamBtn}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                deleteTeam.reset();
                setConfirmDelete(true);
              }}
            >
              {t.trainerWorkspace.deleteTeamBtn}
            </Button>
          </Inline>
        </Inline>
        {editingSquad && (
          <>
            <Alert tone="info">{t.trainerWorkspace.squadEmptyHint}</Alert>
            <AddSquadPlayer tm={tm} />
          </>
        )}
        <MasterSquadTable tm={tm} readOnly={!editingSquad} />
      </Stack>

      <Modal
        open={editOpen}
        busy={updateTeam.isPending}
        title={t.trainerWorkspace.editTeamBtn}
        closeLabel={t.actions.close}
        onClose={() => setEditOpen(false)}
        footer={
          <Inline gap={2} justify="end">
            <Button
              variant="secondary"
              size="sm"
              disabled={updateTeam.isPending}
              onClick={() => setEditOpen(false)}
            >
              {t.actions.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={updateTeam.isPending}
              disabled={!canSaveEdit || updateTeam.isPending}
              onClick={(e) => {
                e.preventDefault();
                handleSaveEdit(e);
              }}
            >
              {t.actions.save}
            </Button>
          </Inline>
        }
      >
        <form onSubmit={handleSaveEdit}>
          <Stack gap={3}>
            {updateTeam.error && (
              <Alert tone="danger">
                {updateTeam.error instanceof HttpApiError
                  ? updateTeam.error.message
                  : t.common.actionFailed}
              </Alert>
            )}
            <SwissClubAutocomplete
              label={t.fields.club}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={clubName}
              onChange={setClubName}
              onSelect={(club: SwissClub) => setClubName(club.name)}
              optionLabel={(club) =>
                t.club.suggestionDetails
                  .replace('{number}', club.sfvClubNumber)
                  .replace(
                    '{association}',
                    t.regionalAssociations[club.regionalAssociation],
                  )
              }
              required
            />
            <Input
              label={t.fields.teamSuffix}
              maxLength={FIELD_MAX_LENGTH.teamSuffix}
              value={teamSuffix}
              onChange={(e) => setTeamSuffix(e.target.value)}
              placeholder={t.fields.teamSuffixPlaceholder}
            />
            <Select
              label={t.fields.sfvCategory}
              value={sfvCategory}
              onChange={(e) => setSfvCategory(e.target.value as SfvCategory)}
            >
              {ALL_SFV_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </Select>
          </Stack>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        busy={deleteTeam.isPending}
        title={t.trainerWorkspace.deleteTeamConfirmTitle}
        confirm={{ label: t.trainerWorkspace.deleteTeamBtn, onConfirm: () => {
          deleteTeam.mutate(tm.id, {
            onSuccess: () => {
              setConfirmDelete(false);
              setExpandedTeamId(null);
              notifySuccess(t.common.changesSaved);
            },
          });
        } }}
        cancelLabel={t.actions.cancel}
        error={
          deleteTeam.error
            ? deleteTeam.error instanceof HttpApiError
              ? deleteTeam.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmDelete(false)}
      >
        <Text size="sm">
          {t.trainerWorkspace.deleteTeamConfirmBody.replace('{team}', displayName)}
        </Text>
      </ConfirmDialog>
    </AccordionItem>
  );
}
