const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_24_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Canonical max character lengths shared across API schemas and frontend inputs. */
export const FIELD_MAX_LENGTH = {
  personNamePart: 60,
  playerNamePart: 80,
  fullName: 120,
  clubName: 120,
  teamSuffix: 40,
  eventName: 140,
  tournamentName: 140,
  venue: 200,
  phone: 40,
  groupName: 32,
  email: 254,
  description: 4000,
  regulationText: 2000,
  customNotes: 4000,
} as const;

/**
 * Person names (user first/last name, player first/last name, coach name):
 * Unicode letters, single spaces, hyphen, apostrophe, period — no digits,
 * emojis, control characters, or HTML/special symbols.
 */
export const PERSON_NAME_PATTERN = /^[\p{L}][\p{L} .'’-]*$/u;

/**
 * Club names, team suffixes, and group names:
 * Unicode letters, ASCII digits, spaces, hyphen, period, apostrophe, slash, ampersand.
 */
export const CLUB_AND_TEAM_NAME_PATTERN = /^[\p{L}0-9][\p{L}0-9 .'’&/-]*$/u;

/**
 * Event titles, tournament custom names, and venues:
 * Allows Swiss tournament naming conventions (e.g. "Junioren E · 1. & 2. Stärkeklasse",
 * "Sportanlage Liebefeld (Halle 1)"), blocking emojis, control chars, and HTML/script chars.
 */
export const EVENT_TITLE_PATTERN = /^[\p{L}0-9][\p{L}0-9 .'’,:&/()·–-]*$/u;

/** Phone numbers: digits, spaces, +, -, /, and parentheses. */
export const PHONE_PATTERN = /^[+0-9][0-9 +()/-]*$/;

/** Matches ASCII control characters (excluding \n and \r) or Unicode pictographic emojis. */
export const CONTROL_OR_EMOJI_PATTERN =
  // eslint-disable-next-line no-control-regex
  /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]|\p{Extended_Pictographic}/u;

export const INVALID_PERSON_NAME_MSG =
  'Nur Buchstaben, Leerzeichen, Bindestrich, Punkt und Apostroph erlaubt.';
export const INVALID_CLUB_OR_TEAM_NAME_MSG =
  'Nur Buchstaben, Zahlen, Leerzeichen sowie - . \' / & erlaubt.';
export const INVALID_EVENT_TITLE_MSG =
  'Enthält unzulässige Sonderzeichen oder Emojis.';
export const INVALID_PHONE_MSG =
  'Ungültige Zeichen in der Telefonnummer.';
export const INVALID_TEXT_CHARS_MSG =
  'Enthält unzulässige Steuerzeichen oder Emojis.';

export function isValidPersonName(
  value: string,
  maxLength: number = FIELD_MAX_LENGTH.personNamePart,
): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= maxLength &&
    PERSON_NAME_PATTERN.test(trimmed)
  );
}

export function isValidClubOrTeamName(
  value: string,
  maxLength: number = FIELD_MAX_LENGTH.clubName,
): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= maxLength &&
    CLUB_AND_TEAM_NAME_PATTERN.test(trimmed)
  );
}

export function isValidEventTitle(
  value: string,
  maxLength: number = FIELD_MAX_LENGTH.eventName,
): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= maxLength &&
    EVENT_TITLE_PATTERN.test(trimmed)
  );
}

export function isValidPhoneNumber(
  value: string,
  maxLength: number = FIELD_MAX_LENGTH.phone,
): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= maxLength &&
    PHONE_PATTERN.test(trimmed)
  );
}

export function hasNoControlOrEmoji(
  value: string,
  maxLength?: number,
): boolean {
  if (maxLength !== undefined && value.length > maxLength) return false;
  return !CONTROL_OR_EMOJI_PATTERN.test(value);
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length <= FIELD_MAX_LENGTH.email && EMAIL_PATTERN.test(trimmed);
}

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTime24(value: string): boolean {
  return TIME_24_PATTERN.test(value.trim());
}
