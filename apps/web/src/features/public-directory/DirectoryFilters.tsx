import { useMemo } from 'react';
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
  Grid,
  Inline,
  Input,
  MultiSelect,
  Stack,
  Text,
} from '../../components/ui';
import type { MultiSelectOption } from '../../components/ui';
import styles from './Directory.module.css';
import type { DirectoryModel } from './useDirectory';

export function DirectoryFilters({
  query,
  setQuery,
  selectedAssociations,
  setSelectedAssociations,
  selectedCategories,
  setSelectedCategories,
  associationCounts,
  isTrainerDefaultFilterActive,
  trainerCategories,
}: DirectoryModel['filters']) {
  const { s2, t } = useI18n();
  const categoryOptions = useMemo<MultiSelectOption[]>(
    () => [
      ...SFV_JUNIOREN_CATEGORIES.map((cat) => ({
        value: cat,
        label: t.categories[cat],
        group: s2.organizer.wizard.categoryGroupJunioren,
      })),
      ...SFV_JUNIORINNEN_CATEGORIES.map((cat) => ({
        value: cat,
        label: t.categories[cat],
        group: s2.organizer.wizard.categoryGroupJuniorinnen,
      })),
    ],
    [
      t.categories,
      s2.organizer.wizard.categoryGroupJunioren,
      s2.organizer.wizard.categoryGroupJuniorinnen,
    ],
  );

  return (
    <Card>
      <CardBody compact>
        <Stack gap={3}>
          <Grid columns={3} gap={3}>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              aria-label={t.common.searchPlaceholder}
            />
            <SwissAssociationMapFilter
              selected={selectedAssociations}
              onChange={setSelectedAssociations}
              counts={associationCounts}
            />
            <MultiSelect
              options={categoryOptions}
              selected={selectedCategories}
              onChange={(next) => setSelectedCategories(next as SfvCategory[])}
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
          </Grid>

          {(selectedAssociations.length > 0 ||
            selectedCategories.length > 0) && (
            <div
              className={styles.activeFiltersBar}
              data-testid="directory-active-category-filters"
            >
              <div className={styles.chipList}>
                {isTrainerDefaultFilterActive && (
                  <Text size="xs" tone="muted" weight="medium">
                    {t.directory.trainerAutoFilterNotice.replace(
                      '{categories}',
                      trainerCategories
                        .map((cat) => t.categories[cat])
                        .join(', '),
                    )}
                  </Text>
                )}
                {selectedAssociations.map((assoc) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    key={assoc}
                    type="button"
                    onClick={() =>
                      setSelectedAssociations((prev) =>
                        prev.filter((a) => a !== assoc),
                      )
                    }
                  >
                    <span>{assoc}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                ))}
                {selectedCategories.map((cat) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    key={cat}
                    type="button"
                    onClick={() =>
                      setSelectedCategories((prev) =>
                        prev.filter((c) => c !== cat),
                      )
                    }
                  >
                    <span>{t.categories[cat]}</span>
                    <span aria-hidden="true">×</span>
                  </Button>
                ))}
              </div>
              <Inline gap={2} wrap>
                {selectedAssociations.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedAssociations([])}
                  >
                    {t.directory.showAllAssociations}
                  </Button>
                )}
                {selectedCategories.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCategories([])}
                  >
                    {t.directory.showAllCategories}
                  </Button>
                )}
              </Inline>
            </div>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
