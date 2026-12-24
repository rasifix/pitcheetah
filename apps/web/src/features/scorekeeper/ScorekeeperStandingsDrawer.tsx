import type { FinalRankingRow, GroupStandingResult } from '@pitcheetah/shared/domain/types';
import { StandingsTable } from '../../components/domain/StandingsTable';
import { Drawer } from '../../components/ui';
import { useI18n } from '../../i18n/I18nContext';

type Props = { open: boolean; onClose: () => void; tournamentName: string; category: string; groupStandings: GroupStandingResult[]; finalRankings: FinalRankingRow[] };
export function ScorekeeperStandingsDrawer({ open, onClose, tournamentName, category, groupStandings, finalRankings }: Props) {
  const { t } = useI18n();
  return <Drawer open={open} title={t.desk.standingsDrawerTitle} subtitle={`${tournamentName} · ${category}`} closeLabel={t.common.close} onClose={onClose}><StandingsTable groupStandings={groupStandings} finalRankings={finalRankings} /></Drawer>;
}
