import { useEffect, useId, useState } from 'react';
import type { InputHTMLAttributes, KeyboardEvent } from 'react';
import { findSwissClubs } from '@pitcheetah/shared/domain/swissClubs';
import type { SwissClub } from '@pitcheetah/shared/domain/swissClubs';
import { Input } from '../ui';
import styles from './SwissClubAutocomplete.module.css';

export interface SwissClubAutocompleteProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange' | 'onSelect' | 'size'
  > {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSelect: (club: SwissClub) => void;
  optionLabel: (club: SwissClub) => string;
}

export function SwissClubAutocomplete({
  label,
  value,
  onChange,
  onSelect,
  optionLabel,
  ...inputProps
}: SwissClubAutocompleteProps) {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [result, setResult] = useState<{ query: string; items: SwissClub[] }>({
    query: '',
    items: [],
  });

  useEffect(() => {
    if (!isOpen || !value.trim()) return;
    let active = true;
    void findSwissClubs(value).then((items) => {
      if (active) setResult({ query: value, items });
    });
    return () => {
      active = false;
    };
  }, [isOpen, value]);

  const options =
    isOpen && value.trim() && result.query === value ? result.items : [];

  const choose = (club: SwissClub) => {
    onChange(club.name);
    onSelect(club);
    setActiveIndex(-1);
    setIsOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && options.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % options.length);
    } else if (event.key === 'ArrowUp' && options.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) =>
        index <= 0 ? options.length - 1 : index - 1,
      );
    } else if (event.key === 'Enter' && isOpen && options[activeIndex]) {
      event.preventDefault();
      choose(options[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className={styles.autocomplete}>
      <Input
        {...inputProps}
        label={label}
        value={value}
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
        aria-expanded={isOpen && options.length > 0}
        aria-controls={listId}
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
        }
      />
      {isOpen && options.length > 0 && (
        <ul id={listId} className={styles.suggestions} role="listbox">
          {options.map((club, index) => (
            <li
              id={`${listId}-option-${index}`}
              key={`${club.sfvClubNumber}-${club.name}`}
              role="option"
              aria-selected={activeIndex === index}
              className={
                activeIndex === index ? styles.activeOption : undefined
              }
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(club)}
            >
              <span className={styles.clubName}>{club.name}</span>
              <span className={styles.clubDetails}>{optionLabel(club)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
