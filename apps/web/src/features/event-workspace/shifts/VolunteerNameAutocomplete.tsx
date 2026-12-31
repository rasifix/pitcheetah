import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useI18n } from '../../../i18n/I18nContext';
import { Badge, Inline, Input } from '../../../components/ui';
import type {
  VolunteerDirectoryEntry,
  VolunteerSuggestion,
} from './shiftPlanSelectors';
import styles from './ShiftPlanTab.module.css';

interface VolunteerNameAutocompleteProps {
  label: string;
  value: string;
  suggestions: VolunteerSuggestion[];
  onChange: (value: string) => void;
  onSelect: (entry: VolunteerDirectoryEntry) => void;
}

export function VolunteerNameAutocomplete({
  label,
  value,
  suggestions,
  onChange,
  onSelect,
}: VolunteerNameAutocompleteProps) {
  const { t } = useI18n();
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const visibleSuggestions = isOpen ? suggestions : [];

  const choose = (entry: VolunteerDirectoryEntry) => {
    onSelect(entry);
    setActiveIndex(-1);
    setIsOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && visibleSuggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((idx) => (idx + 1) % visibleSuggestions.length);
    } else if (event.key === 'ArrowUp' && visibleSuggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((idx) =>
        idx <= 0 ? visibleSuggestions.length - 1 : idx - 1,
      );
    } else if (
      event.key === 'Enter' &&
      isOpen &&
      activeIndex >= 0 &&
      visibleSuggestions[activeIndex]
    ) {
      event.preventDefault();
      choose(visibleSuggestions[activeIndex].entry);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className={styles.autocomplete}>
      <Input
        label={label}
        value={value}
        required
        autoComplete="off"
        onChange={(event) => {
          onChange(event.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={visibleSuggestions.length > 0}
        aria-controls={listId}
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined
        }
      />

      {visibleSuggestions.length > 0 && (
        <ul id={listId} className={styles.suggestions} role="listbox">
          {visibleSuggestions.map(({ entry, hasOverlap }, index) => {
            const countLabel =
              entry.shifts.length === 1
                ? t.shifts.volunteerSingleShift
                : t.shifts.volunteerMultiShifts.replace(
                    '{count}',
                    String(entry.shifts.length),
                  );
            const meta = [
              entry.email,
              entry.phone,
              entry.clubTeamAffiliation,
            ]
              .filter(Boolean)
              .join(' · ');

            return (
              <li
                key={entry.email}
                id={`${listId}-opt-${index}`}
                role="option"
                aria-selected={activeIndex === index}
                className={`${styles.suggestionItem} ${
                  activeIndex === index ? styles.suggestionItemActive : ''
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(entry)}
              >
                <div className={styles.suggestionTop}>
                  <span className={styles.suggestionName}>{entry.name}</span>
                  <Inline gap={1}>
                    {hasOverlap && (
                      <Badge tone="warning">
                        {t.shifts.autocompleteOverlapBadge}
                      </Badge>
                    )}
                    <Badge tone="neutral">{countLabel}</Badge>
                  </Inline>
                </div>
                <span className={styles.suggestionMeta}>{meta}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
