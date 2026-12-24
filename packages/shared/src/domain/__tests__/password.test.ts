import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  isPasswordPolicyValid,
} from '../password.js';
import { createUserBodySchema } from '../../schemas/auth.js';

describe('NIST SP 800-63B-4 password policy', () => {
  it('accepts >= 15-char lowercase passphrases with spaces and no digits/specials/uppercase', () => {
    const phrase = evaluatePasswordStrength('gruener rasen am sonntag');
    expect(phrase.isValid).toBe(true);
    expect(phrase.issues).toEqual([]);
    expect(phrase.level).toBe('very_strong');
    expect(phrase.score).toBe(5);

    // Exactly 15 lowercase characters (no digits/symbols/uppercase required)
    const minPhrase = evaluatePasswordStrength('blauer himmel x');
    expect(minPhrase.isValid).toBe(true);
    expect(minPhrase.remainingChars).toBe(0);
  });

  it('rejects passwords shorter than 15 characters', () => {
    const empty = evaluatePasswordStrength('');
    expect(empty.level).toBe('empty');
    expect(empty.isValid).toBe(false);
    expect(empty.remainingChars).toBe(15);

    const short = evaluatePasswordStrength('Turnier2027!#a'); // 14 chars
    expect(short.isValid).toBe(false);
    expect(short.issues).toContain('too_short');
    expect(short.remainingChars).toBe(1);
  });

  it('rejects trivial patterns (repeats, keyboard/numeric/alphabet runs, common passwords)', () => {
    expect(
      evaluatePasswordStrength('aaaaaaaaaaaaaaa').issues,
    ).toContain('low_variety');
    expect(
      evaluatePasswordStrength('abababababababa').issues,
    ).toContain('low_variety');
    expect(
      evaluatePasswordStrength('testtesttesttest').issues,
    ).toContain('low_variety');
    expect(
      evaluatePasswordStrength('123456789012345').issues,
    ).toContain('sequential_pattern');
    expect(
      evaluatePasswordStrength('qwertzuiopasdfg').issues,
    ).toContain('sequential_pattern');
    expect(
      evaluatePasswordStrength('abcdefghijklmno').issues,
    ).toContain('sequential_pattern');
    expect(
      evaluatePasswordStrength('password12345678').issues,
    ).toContain('common_password');
  });

  it('rejects passwords containing personal info or product name', () => {
    const ctx = {
      firstName: 'Sandra',
      lastName: 'Moser',
      email: 'sandra.moser@fcbelp.ch',
    };
    expect(
      evaluatePasswordStrength('mein passwort sandra ok', ctx).issues,
    ).toContain('contains_personal_info');
    expect(
      evaluatePasswordStrength('moser spielt am sonntag', ctx).issues,
    ).toContain('contains_personal_info');
    expect(
      evaluatePasswordStrength('mein pitcheetah zugang!', ctx).issues,
    ).toContain('contains_personal_info');
    expect(isPasswordPolicyValid('sonntag morgen rasenplatz', ctx)).toBe(true);
  });

  it('enforces policy on createUserBodySchema including personal info check', () => {
    expect(
      createUserBodySchema.safeParse({
        firstName: 'Sandra',
        lastName: 'Moser',
        email: 'sandra@fcbelp.ch',
        password: 'sonntag morgen am rasenplatz',
      }).success,
    ).toBe(true);

    expect(
      createUserBodySchema.safeParse({
        firstName: 'Sandra',
        lastName: 'Moser',
        email: 'sandra@fcbelp.ch',
        password: 'sandra spielt am sonntag',
      }).success,
    ).toBe(false);

    expect(
      createUserBodySchema.safeParse({
        firstName: 'Sandra',
        lastName: 'Moser',
        email: 'sandra@fcbelp.ch',
        password: 'kurz genug 123',
      }).success,
    ).toBe(false);
  });
});
