export const MIN_PASSWORD_LENGTH = 15;
export const MAX_PASSWORD_LENGTH = 128;

export interface PasswordContext {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export type PasswordIssueCode =
  | 'too_short'
  | 'too_long'
  | 'low_variety'
  | 'sequential_pattern'
  | 'common_password'
  | 'contains_personal_info';

export type PasswordStrengthLevel =
  | 'empty'
  | 'weak'
  | 'fair'
  | 'good'
  | 'strong'
  | 'very_strong';

export interface PasswordEvaluation {
  isValid: boolean;
  issues: PasswordIssueCode[];
  score: 0 | 1 | 2 | 3 | 4 | 5;
  level: PasswordStrengthLevel;
  remainingChars: number;
}

const KNOWN_SEQUENCES = [
  '012345678901234567890',
  '098765432109876543210',
  'abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz',
  'zyxwvutsrqponmlkjihgfedcbazyxwvutsrqponmlkjihgfedcba',
  'qwertzuiopasdfghjklyxcvbnm',
  'mnbvcxylkjhgfdsapoiuztrewq',
  'qwertyuiopasdfghjklzxcvbnm',
  'mnbvcxzlkjhgfdsapoiuytrewq',
  '1234567890qwertzuiopasdfghjklyxcvbnm',
  '1234567890qwertyuiopasdfghjklzxcvbnm',
];

const COMMON_LONG_PASSWORDS = new Set([
  'password1234567',
  'password12345678',
  'password123456789',
  'passwordpassword',
  'passwort1234567',
  'passwort12345678',
  'passwortpasswort',
  'fussball1234567',
  'fussball12345678',
  'fussballfussball',
  'iloveyouiloveyou',
  'letmeinletmein1',
  'welcome12345678',
  'admin1234567890',
  'qwertyuiop12345',
  'qwertzuiop12345',
]);

function hasLongMonotonicRun(compact: string): boolean {
  if (compact.length < 10) return false;
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < compact.length; i += 1) {
    const diff = compact.charCodeAt(i) - compact.charCodeAt(i - 1);
    asc = diff === 1 ? asc + 1 : 1;
    desc = diff === -1 ? desc + 1 : 1;
    if (asc >= 10 || desc >= 10) return true;
  }
  return false;
}

function isSequentialPattern(lower: string): boolean {
  const compact = lower.replace(/[\s_-]+/g, '');
  if (compact.length < 10) return false;
  if (KNOWN_SEQUENCES.some((seq) => seq.includes(compact))) {
    return true;
  }
  return hasLongMonotonicRun(compact);
}

function isLowVariety(lower: string): boolean {
  if (lower.length < MIN_PASSWORD_LENGTH) return false;
  if (new Set(lower).size < 4) return true;
  if (/(.)\1{5,}/u.test(lower)) return true;
  if (/^(.{1,4})\1{2,}$/u.test(lower)) return true;
  return false;
}

function containsPersonalContext(
  lower: string,
  context?: PasswordContext,
): boolean {
  if (lower.includes('pitcheetah')) return true;
  if (!context) return false;

  const first = context.firstName?.trim().toLowerCase() ?? '';
  if (first.length >= 3 && lower.includes(first)) return true;

  const last = context.lastName?.trim().toLowerCase() ?? '';
  if (last.length >= 3 && lower.includes(last)) return true;

  const email = context.email?.trim().toLowerCase() ?? '';
  if (email) {
    if (lower.includes(email)) return true;
    const localPart = email.split('@')[0] ?? '';
    if (localPart.length >= 4 && lower.includes(localPart)) return true;
  }
  return false;
}

function estimateEntropyBits(password: string): number {
  let pool = 0;
  if (/\p{Ll}/u.test(password)) pool += 26;
  if (/\p{Lu}/u.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/\s/.test(password)) pool += 1;
  if (/[^\p{L}\p{N}\s]/u.test(password)) pool += 32;
  const effectivePool = Math.max(pool, 26);

  const words = password
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const wordBonus = words.length >= 4 ? 24 : words.length >= 3 ? 12 : 0;

  return password.length * Math.log2(effectivePool) + wordBonus;
}

export function evaluatePasswordStrength(
  password: string,
  context?: PasswordContext,
): PasswordEvaluation {
  const remainingChars = Math.max(0, MIN_PASSWORD_LENGTH - password.length);
  if (password.length === 0) {
    return {
      isValid: false,
      issues: ['too_short'],
      score: 0,
      level: 'empty',
      remainingChars,
    };
  }

  const lower = password.toLowerCase();
  const compact = lower.replace(/[\s_-]+/g, '');
  const issues: PasswordIssueCode[] = [];

  if (password.length < MIN_PASSWORD_LENGTH) {
    issues.push('too_short');
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    issues.push('too_long');
  }
  if (isLowVariety(lower)) {
    issues.push('low_variety');
  }
  if (isSequentialPattern(lower)) {
    issues.push('sequential_pattern');
  }
  if (COMMON_LONG_PASSWORDS.has(compact)) {
    issues.push('common_password');
  }
  if (containsPersonalContext(lower, context)) {
    issues.push('contains_personal_info');
  }

  if (issues.length > 0) {
    return {
      isValid: false,
      issues,
      score: 1,
      level: 'weak',
      remainingChars,
    };
  }

  const entropy = estimateEntropyBits(password);
  if (password.length >= 24 || entropy >= 115) {
    return {
      isValid: true,
      issues: [],
      score: 5,
      level: 'very_strong',
      remainingChars: 0,
    };
  }
  if (password.length >= 19 || entropy >= 95) {
    return {
      isValid: true,
      issues: [],
      score: 4,
      level: 'strong',
      remainingChars: 0,
    };
  }
  if (password.length >= 17 || entropy >= 80) {
    return {
      isValid: true,
      issues: [],
      score: 3,
      level: 'good',
      remainingChars: 0,
    };
  }
  return {
    isValid: true,
    issues: [],
    score: 2,
    level: 'fair',
    remainingChars: 0,
  };
}

export function isPasswordPolicyValid(
  password: string,
  context?: PasswordContext,
): boolean {
  return evaluatePasswordStrength(password, context).isValid;
}

export function getPasswordIssueMessageDe(issue: PasswordIssueCode): string {
  switch (issue) {
    case 'too_short':
      return `Das Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`;
    case 'too_long':
      return `Das Passwort darf höchstens ${MAX_PASSWORD_LENGTH} Zeichen lang sein.`;
    case 'low_variety':
      return 'Das Passwort besteht aus zu wenigen verschiedenen oder zu oft wiederholten Zeichen.';
    case 'sequential_pattern':
      return 'Bitte verwende keine einfachen Zahlen-, Alphabet- oder Tastaturfolgen.';
    case 'common_password':
      return 'Dieses Passwort ist zu häufig und leicht erratbar.';
    case 'contains_personal_info':
      return 'Das Passwort darf weder deinen Namen, deine E-Mail-Adresse noch «Pitcheetah» enthalten.';
  }
}
