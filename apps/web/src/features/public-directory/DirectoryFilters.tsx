import { useId, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSliders } from '@fortawesome/free-solid-svg-icons';
import {
  SFV_JUNIOREN_CATEGORIES,
  SFV_JUNIORINNEN_CATEGORIES,
} from '@pitcheetah/shared/domain/sfv';
import type { SfvCategory } from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { SwissAssociationMapFilter } from '../../components/domain/SwissAssociationMapFilter';
import {
  Button,
  Card,
  CardBody,
  Checkbox,
  Grid,
  Input,
  MultiSelect,
  Stack,
  Text,
} from '../../components/ui';
import type { MultiSelectOption } from '../../components/ui';
import styles from './Directory.module.css';
import { DirectoryStrengthLevelFilter } from './DirectoryStrengthLevelFilter';
import { DirectoryDefaultNotice } from './DirectoryDefaultNotice';
import type { DirectoryFiltersProps } from './types';

export function DirectoryFilters({
  values,
  defaults,
  associationCounts,
  actions,
}: DirectoryFiltersProps) {
  const { query, selectedAssociations, selectedCategories, selectedStrengthLevels, onlyOpenRegistration, includeWaitlist, showCancelled } = values;
  const { isStandardClubAssociationDefaultActive, standardClubAssociation, isTrainerDefaultFilterActive, trainerCategories } = defaults;
  const { setQuery, setSelectedAssociations, setSelectedCategories, setSelectedStrengthLevels, setOnlyOpenRegistration, setIncludeWaitlist, setShowCancelled } = actions;
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const categoryOptions = useMemo<MultiSelectOption[]>(
    () => [
      ...SFV_JUNIOREN_CATEGORIES.map((cat) => ({
        value: cat,
        label: t.categories[cat],
        group: t.organizer.wizard.categoryGroupJunioren,
      })),
      ...SFV_JUNIORINNEN_CATEGORIES.map((cat) => ({
        value: cat,
        label: t.categories[cat],
        group: t.organizer.wizard.categoryGroupJuniorinnen,
      })),
    ],
    [
      t.categories,
      t.organizer.wizard.categoryGroupJunioren,
      t.organizer.wizard.categoryGroupJuniorinnen,
    ],
  );
  const activeFilterCount =
    selectedAssociations.length +
    selectedCategories.length +
    selectedStrengthLevels.length +
    Number(onlyOpenRegistration) +
    Number(!includeWaitlist) +
    Number(showCancelled);

  return (
    <Card>
      <CardBody compact>
        <Stack gap={3}>
          <div className={styles.searchFilterRow}>
            <div className={styles.searchField}>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                aria-label={t.common.searchPlaceholder}
              />
            </div>
            <Button
              variant="primary"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setIsOpen((open) => !open)}
            >
              <FontAwesomeIcon
                className={styles.filterIcon}
                icon={faSliders}
                aria-hidden="true"
              />
              <span>
                {t.directory.filters}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
              <svg
                className={`${styles.filterCaret} ${isOpen ? styles.filterCaretOpen : ''}`}
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m3 6 5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Button>
          </div>

          {isOpen ? (
            <div id={panelId} className={styles.filterPanel}>
              <Grid columns={2} gap={3}>
                <div className={styles.filterField}>
                  <Text size="xs" weight="semibold">
                    {t.fields.regionalAssociation}
                  </Text>
                  <SwissAssociationMapFilter
                    selected={selectedAssociations}
                    onChange={setSelectedAssociations}
                    counts={associationCounts}
                  />
                </div>
                <div className={styles.filterFieldStack}>
                  <div className={styles.filterField}>
                    <Text size="xs" weight="semibold">
                      {t.fields.category}
                    </Text>
                    <MultiSelect
                      options={categoryOptions}
                      selected={selectedCategories}
                      onChange={(next) =>
                        setSelectedCategories(next as SfvCategory[])
                      }
                      placeholder={t.common.allCategories}
                      ariaLabel={t.common.allCategories}
                      selectedSummary={(count) =>
                        t.directory.categoriesSelectedCount.replace(
                          '{count}',
                          String(count),
                        )
                      }
                      clearLabel={t.directory.clearCategorySelection}
                      testId="directory-category-multiselect"
                    />
                  </div>
                  <DirectoryStrengthLevelFilter
                    selected={selectedStrengthLevels}
                    onChange={setSelectedStrengthLevels}
                  />
                </div>
              </Grid>

              <DirectoryDefaultNotice
                association={
                  isStandardClubAssociationDefaultActive
                    ? standardClubAssociation
                    : undefined
                }
                categories={
                  isTrainerDefaultFilterActive ? trainerCategories : []
                }
                showResetActions
                onClearAssociation={() => setSelectedAssociations([])}
                onClearCategories={() => setSelectedCategories([])}
              />

              <div className={styles.registrationFilters}>
                <Checkbox
                  label={t.directory.onlyOpenRegistration}
                  checked={onlyOpenRegistration}
                  onChange={(e) => setOnlyOpenRegistration(e.target.checked)}
                />
                <Checkbox
                  label={t.directory.includeWaitlist}
                  checked={includeWaitlist}
                  onChange={(e) => setIncludeWaitlist(e.target.checked)}
                />
                <Checkbox
                  label={t.directory.showCancelled}
                  checked={showCancelled}
                  onChange={(e) => setShowCancelled(e.target.checked)}
                />
              </div>

            </div>
          ) : activeFilterCount > 0 ? (
            <div
              className={styles.activeFiltersBar}
              data-testid="directory-active-category-filters"
            >
              <div className={styles.chipList}>
                <DirectoryDefaultNotice
                  association={
                    isStandardClubAssociationDefaultActive
                      ? standardClubAssociation
                      : undefined
                  }
                  categories={
                    isTrainerDefaultFilterActive ? trainerCategories : []
                  }
                />
                {selectedAssociations.map((assoc) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    key={assoc}
                    onClick={() =>
                      setSelectedAssociations((prev) =>
                        prev.filter((item) => item !== assoc),
                      )
                    }
                  >
                    <span>{assoc}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                ))}
                {selectedCategories.map((category) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    key={category}
                    onClick={() =>
                      setSelectedCategories((prev) =>
                        prev.filter((item) => item !== category),
                      )
                    }
                  >
                    <span>{t.categories[category]}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                ))}
                {selectedStrengthLevels.map((level) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    key={level}
                    onClick={() =>
                      setSelectedStrengthLevels((prev) =>
                        prev.filter((item) => item !== level),
                      )
                    }
                  >
                    <span>{t.strengthLevels[level]}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                ))}
                {onlyOpenRegistration && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setOnlyOpenRegistration(false)}
                  >
                    <span>{t.directory.onlyOpenRegistration}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                )}
                {!includeWaitlist && (
                  <Button variant="ghost" size="sm" onClick={() => setIncludeWaitlist(true)}>
                    <span>{t.directory.excludeWaitlist}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                )}
                {showCancelled && (
                  <Button variant="ghost" size="sm" onClick={() => setShowCancelled(false)}>
                    <span>{t.directory.showCancelled}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                )}
              </div>
              <div className={styles.activeFilterActions}>
                {selectedAssociations.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedAssociations([])}
                  >
                    {t.directory.showAllAssociations}
                  </Button>
                )}
                {isTrainerDefaultFilterActive && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCategories([])}
                  >
                    {t.directory.showAllCategories}
                  </Button>
                )}
              </div>
            </div>
          ) : null}
        </Stack>
      </CardBody>
    </Card>
  );
}
