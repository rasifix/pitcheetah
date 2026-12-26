import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ALL_SFV_CATEGORIES,
  formatFullTeamName,
} from '@pitcheetah/shared/domain/sfv';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import {
  FIELD_MAX_LENGTH,
  isValidClubOrTeamName,
} from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import { useDeleteTrainerTeam, useUpdateTrainerTeam } from '../../api/queries';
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
  const { t, ta } = useI18n();
  const deleteTeam = useDeleteTrainerTeam();
  const updateTeam = useUpdateTrainerTeam();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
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
      { onSuccess: () => setEditOpen(false) },
    );
  };

  return (
    <AccordionItem
      open={isOpen}
      data-testid={`trainer-team-squad-${tm.id}`}
      onToggle={() => {
        setExpandedTeamId(isOpen ? null : tm.id);
      }}
      header={
        <>
          <Text as="span" size="base" weight="bold">
            {displayName}
          </Text>
          <Badge tone="category">{t.categories[tm.sfvCategory]}</Badge>
          <Badge tone={isOpen ? 'primary' : 'neutral'}>
            {ta.squadCountBadge.replace('{count}', String(tm.players.length))}
          </Badge>
        </>
      }
    >
      <Stack gap={4}>
        <Inline justify="between" wrap gap={2}>
          <Text size="sm" weight="bold">
            {displayName} — {ta.squadHeading}
          </Text>
          <Inline gap={2}>
            <Button variant="secondary" size="sm" onClick={openEditModal}>
              {ta.editTeamBtn}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                deleteTeam.reset();
                setConfirmDelete(true);
              }}
            >
              {ta.deleteTeamBtn}
            </Button>
          </Inline>
        </Inline>
        <Alert tone="info">{ta.squadEmptyHint}</Alert>
        <AddSquadPlayer tm={tm} />
        <MasterSquadTable tm={tm} />
      </Stack>

      <Modal
        open={editOpen}
        busy={updateTeam.isPending}
        title={ta.editTeamModalTitle}
        closeLabel={t.common.close}
        onClose={() => setEditOpen(false)}
        footer={
          <Inline gap={2} justify="end">
            <Button
              variant="secondary"
              size="sm"
              disabled={updateTeam.isPending}
              onClick={() => setEditOpen(false)}
            >
              {ta.cancelEditBtn}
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
              {ta.saveChangesBtn}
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
            <Input
              label={ta.clubLabel}
              maxLength={FIELD_MAX_LENGTH.clubName}
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              required
            />
            <Input
              label={ta.teamSuffixLabel}
              maxLength={FIELD_MAX_LENGTH.teamSuffix}
              value={teamSuffix}
              onChange={(e) => setTeamSuffix(e.target.value)}
              placeholder={ta.teamSuffixPlaceholder}
            />
            <Select
              label={ta.categoryLabel}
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
        title={ta.deleteTeamConfirmTitle}
        confirmLabel={ta.deleteTeamBtn}
        cancelLabel={ta.cancelEditBtn}
        error={
          deleteTeam.error
            ? deleteTeam.error instanceof HttpApiError
              ? deleteTeam.error.message
              : t.common.actionFailed
            : null
        }
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteTeam.mutate(tm.id, {
            onSuccess: () => {
              setConfirmDelete(false);
              setExpandedTeamId(null);
            },
          });
        }}
      >
        <Text size="sm">
          {ta.deleteTeamConfirmBody.replace('{team}', displayName)}
        </Text>
      </ConfirmDialog>
    </AccordionItem>
  );
}
