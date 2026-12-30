import { describe, expect, it } from 'vitest';
import {
  hasNoControlOrEmoji,
  isValidClubOrTeamName,
  isValidEmail,
  isValidEventTitle,
  isValidIsoDate,
  isValidPersonName,
  isValidPhoneNumber,
  isValidTime24,
} from '../validation.js';
import { createUserBodySchema } from '../../schemas/auth.js';
import { createEventBodySchema, updateTournamentBodySchema } from '../../schemas/events.js';
import { createTrainerTeamBodySchema } from '../../schemas/registrations.js';

describe('shared form format validators', () => {
  it('keeps omitted schedule fields out of tournament visibility patches', () => {
    const patch = { showScoresPublicly: false };
    expect(updateTournamentBodySchema.parse(patch)).toStrictEqual(patch);
    const unscheduled = { date: '', startTime: '' };
    expect(updateTournamentBodySchema.parse(unscheduled)).toStrictEqual(unscheduled);
  });

  it('validates email format', () => {
    expect(isValidEmail('sandra.moser@fcbelp.ch')).toBe(true);
    expect(isValidEmail(' ok+1@sc-buchsi.co.uk ')).toBe(true);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('user@domain')).toBe(false);
    expect(isValidEmail('user@domain.c')).toBe(false);
    expect(isValidEmail('user name@domain.ch')).toBe(false);
  });

  it('validates ISO calendar dates', () => {
    expect(isValidIsoDate('2027-01-16')).toBe(true);
    expect(isValidIsoDate('2024-02-29')).toBe(true);
    expect(isValidIsoDate('2025-02-29')).toBe(false);
    expect(isValidIsoDate('2027-13-01')).toBe(false);
    expect(isValidIsoDate('16.01.2027')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });

  it('validates 24-hour HH:MM times', () => {
    expect(isValidTime24('08:00')).toBe(true);
    expect(isValidTime24('23:59')).toBe(true);
    expect(isValidTime24('24:00')).toBe(false);
    expect(isValidTime24('8:00')).toBe(false);
    expect(isValidTime24('')).toBe(false);
  });

  it('validates Swiss person names and rejects emojis, control chars, digits, and HTML', () => {
    expect(isValidPersonName('Müller-Meier')).toBe(true);
    expect(isValidPersonName("Jean-Luc d'Amico")).toBe(true);
    expect(isValidPersonName('Lukas Šarić')).toBe(true);
    expect(isValidPersonName('M. Keller')).toBe(true);
    expect(isValidPersonName('Lukas ⚽')).toBe(false);
    expect(isValidPersonName('<b>Hack</b>')).toBe(false);
    expect(isValidPersonName('Max\nMuster')).toBe(false);
    expect(isValidPersonName('Max\tMuster')).toBe(false);
    expect(isValidPersonName('User123')).toBe(false);
    expect(isValidPersonName('Max$Muster')).toBe(false);
  });

  it('validates club/team names and rejects emojis, control chars, and HTML', () => {
    expect(isValidClubOrTeamName('FC St. Gallen 1879')).toBe(true);
    expect(isValidClubOrTeamName('SC Münchenbuchsee')).toBe(true);
    expect(isValidClubOrTeamName('FC Thun & Oberland')).toBe(true);
    expect(isValidClubOrTeamName('orange')).toBe(true);
    expect(isValidClubOrTeamName('1a')).toBe(true);
    expect(isValidClubOrTeamName('FC 🔥')).toBe(false);
    expect(isValidClubOrTeamName('<script>alert(1)</script>')).toBe(false);
    expect(isValidClubOrTeamName('FC\tBern')).toBe(false);
    expect(isValidClubOrTeamName('FC@Bern')).toBe(false);
  });

  it('validates event/tournament titles and venues', () => {
    expect(isValidEventTitle('Junioren E · 1. & 2. Stärkeklasse')).toBe(true);
    expect(isValidEventTitle('Sportanlage Liebefeld (Halle 1), Bern')).toBe(true);
    expect(isValidEventTitle('Hallenturnier 2026/27 – Winter')).toBe(true);
    expect(isValidEventTitle('Turnier 🏆')).toBe(false);
    expect(isValidEventTitle('Turnier <img src=x>')).toBe(false);
    expect(isValidEventTitle('Line1\nLine2')).toBe(false);
  });

  it('validates phone numbers and free-text control/emoji filtering', () => {
    expect(isValidPhoneNumber('+41 79 512 44 18')).toBe(true);
    expect(isValidPhoneNumber('+41 (0)31 123-45-67')).toBe(true);
    expect(isValidPhoneNumber('abc123')).toBe(false);
    expect(isValidPhoneNumber('+41 79 📱')).toBe(false);

    expect(hasNoControlOrEmoji('Parkplätze hinter der Halle.\nKiosk offen.')).toBe(true);
    expect(hasNoControlOrEmoji('Kiosk 🌭 offen!')).toBe(false);
    expect(hasNoControlOrEmoji('Null\x00Byte')).toBe(false);
  });

  it('enforces sensible max lengths across all name, title, phone, email, and text validators', () => {
    expect(isValidPersonName('a'.repeat(60))).toBe(true);
    expect(isValidPersonName('a'.repeat(61))).toBe(false);
    expect(isValidClubOrTeamName('a'.repeat(120))).toBe(true);
    expect(isValidClubOrTeamName('a'.repeat(121))).toBe(false);
    expect(isValidClubOrTeamName('a'.repeat(41), 40)).toBe(false);
    expect(isValidEventTitle('a'.repeat(140))).toBe(true);
    expect(isValidEventTitle('a'.repeat(141))).toBe(false);
    expect(isValidPhoneNumber('0'.repeat(40))).toBe(true);
    expect(isValidPhoneNumber('0'.repeat(41))).toBe(false);
    expect(isValidEmail(`${'a'.repeat(245)}@test.ch`)).toBe(true);
    expect(isValidEmail(`${'a'.repeat(250)}@test.ch`)).toBe(false);
    expect(hasNoControlOrEmoji('a'.repeat(4000), 4000)).toBe(true);
    expect(hasNoControlOrEmoji('a'.repeat(4001), 4000)).toBe(false);
  });

  it('rejects emojis and HTML in shared Zod request schemas', () => {
    expect(
      createUserBodySchema.safeParse({
        firstName: 'Max ⚽',
        lastName: 'Muster',
        email: 'max@example.ch',
        password: 'bergsee-fuchs-kaffee-9284',
      }).success,
    ).toBe(false);

    expect(
      createTrainerTeamBodySchema.safeParse({
        clubName: '<img src=x onerror=alert(1)>',
        sfvCategory: 'JUNIOREN_E',
      }).success,
    ).toBe(false);

    expect(
      createEventBodySchema.safeParse({
        name: 'Cup 🏆',
        clubName: 'FC Bern',
        regionalAssociation: 'FVBJ',
        venue: 'Halle 1',
        contactEmail: 'ok@fcbern.ch',
        tournamentDays: ['2027-06-12'],
      }).success,
    ).toBe(false);
  });
});
