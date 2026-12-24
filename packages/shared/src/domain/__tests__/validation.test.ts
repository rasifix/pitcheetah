import { describe, expect, it } from 'vitest';
import {
  isValidEmail,
  isValidIsoDate,
  isValidTime24,
} from '../validation.js';

describe('shared form format validators', () => {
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
});
