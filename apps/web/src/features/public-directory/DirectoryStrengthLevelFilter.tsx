import { useMemo } from 'react';
import { STRENGTH_LEVELS } from '@pitcheetah/shared/domain/sfv';
import type { StrengthLevel } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { MultiSelect, Text } from '../../components/ui';
import type { MultiSelectOption } from '../../components/ui';
import styles from './Directory.module.css';

export function DirectoryStrengthLevelFilter({
  selected,
  onChange,
}: {
  selected: StrengthLevel[];
  onChange: (next: StrengthLevel[]) => void;
}) {
  const { s2, t } = useI18n();
  const options = useMemo<MultiSelectOption[]>(
    () =>
      STRENGTH_LEVELS.map((level) => ({
        value: level,
        label: t.strengthLevels[level],
      })),
    [t.strengthLevels],
  );

  return (
    <div className={styles.filterField}>
      <Text size="xs" weight="semibold">
        {s2.organizer.wizard.stepLabels.strengthLevel}
      </Text>
      <MultiSelect
        options={options}
        selected={selected}
        onChange={(next) => onChange(next as StrengthLevel[])}
        placeholder={t.directory.allStrengthLevels}
        ariaLabel={s2.organizer.wizard.stepLabels.strengthLevel}
        selectedSummary={(count) =>
          t.directory.strengthLevelsSelectedCount.replace(
            '{count}',
            String(count),
          )
        }
        clearLabel={t.directory.clearCategorySelection}
        testId="directory-strength-multiselect"
      />
    </div>
  );
}
