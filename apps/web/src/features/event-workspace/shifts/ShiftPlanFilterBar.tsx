import { SHIFT_TASK_CATEGORIES } from '@pitcheetah/shared';
import type { ShiftTaskCategory } from '@pitcheetah/shared';
import { useI18n } from '../../../i18n/I18nContext';
import { Checkbox, Select } from '../../../components/ui';
import { formatDateCH, type ShiftPlanFilters } from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

export type ShiftPlanViewMode = 'BY_TASK' | 'BY_DAY' | 'BY_VOLUNTEER';

interface ShiftPlanFilterBarProps {
  viewMode: ShiftPlanViewMode;
  volunteerCount: number;
  availableDates: string[];
  filters: ShiftPlanFilters;
  onChange: (next: { viewMode?: ShiftPlanViewMode; filters?: ShiftPlanFilters }) => void;
}

export function ShiftPlanFilterBar({
  viewMode,
  volunteerCount,
  availableDates,
  filters,
  onChange,
}: ShiftPlanFilterBarProps) {
  const { t } = useI18n();

  return (
    <div className={styles.filterRow}>
      <div className={styles.viewSwitch} role="group">
        <button
          type="button"
          className={`${styles.viewBtn} ${viewMode === 'BY_TASK' ? styles.viewBtnActive : ''}`}
          onClick={() => onChange({ viewMode: 'BY_TASK' })}
        >
          {t.shifts.viewByTask}
        </button>
        <button
          type="button"
          className={`${styles.viewBtn} ${viewMode === 'BY_DAY' ? styles.viewBtnActive : ''}`}
          onClick={() => onChange({ viewMode: 'BY_DAY' })}
        >
          {t.shifts.viewChronological}
        </button>
        <button
          type="button"
          className={`${styles.viewBtn} ${viewMode === 'BY_VOLUNTEER' ? styles.viewBtnActive : ''}`}
          onClick={() => onChange({ viewMode: 'BY_VOLUNTEER' })}
        >
          {`${t.shifts.viewByVolunteer} (${volunteerCount})`}
        </button>
      </div>

      <div className={styles.filterControls}>
        <div className={styles.filterSelect}>
          <Select
            aria-label={t.shifts.shiftDateLabel}
            value={filters.date}
            onChange={(e) =>
              onChange({ filters: { ...filters, date: e.target.value } })
            }
          >
            <option value="ALL">{t.shifts.filterAllDates}</option>
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {formatDateCH(d)}
              </option>
            ))}
          </Select>
        </div>
        <div className={styles.filterSelect}>
          <Select
            aria-label={t.shifts.taskCategoryLabel}
            value={filters.category}
            onChange={(e) =>
              onChange({
                filters: {
                  ...filters,
                  category: (e.target.value || 'ALL') as ShiftTaskCategory | 'ALL',
                },
              })
            }
          >
            <option value="ALL">{t.shifts.filterAllCategories}</option>
            {SHIFT_TASK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.shifts.categories[cat]}
              </option>
            ))}
          </Select>
        </div>
        {viewMode !== 'BY_VOLUNTEER' && (
          <Checkbox
            label={t.shifts.filterUnfilledOnly}
            checked={filters.unfilledOnly}
            onChange={(e) =>
              onChange({
                filters: { ...filters, unfilledOnly: e.target.checked },
              })
            }
          />
        )}
      </div>
    </div>
  );
}
