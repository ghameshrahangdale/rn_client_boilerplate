import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateRequired,
} from '../src/utils/validation';

describe('validation utilities', () => {
  describe('validateRequired', () => {
    it('returns error for empty or whitespace strings', () => {
      expect(validateRequired('', 'Full name')).toBe('Full name is required');
      expect(validateRequired('   ', 'Full name')).toBe(
        'Full name is required',
      );
    });

    it('returns empty string for valid input', () => {
      expect(validateRequired('Ada Lovelace', 'Full name')).toBe('');
    });
  });

  describe('validateEmail', () => {
    it('validates empty, missing @, malformed, and valid emails', () => {
      expect(validateEmail('')).toBe('Email is required');
      expect(validateEmail('invalid-email')).toBe(
        'Please include "@" in your email address',
      );
      expect(validateEmail('user@domain')).toBe(
        'Please enter a valid email address',
      );
      expect(validateEmail(' user@example.com ')).toBe('');
    });
  });

  describe('validatePassword', () => {
    it('validates basic password length', () => {
      expect(validatePassword('')).toBe('Password is required');
      expect(validatePassword('12345')).toBe('Min 6 characters');
      expect(validatePassword('123456')).toBe('');
    });

    it('enforces strict rules when strict is enabled', () => {
      expect(validatePassword('abc', { strict: true })).toContain(
        '6 characters',
      );
      expect(validatePassword('abcdef', { strict: true })).toContain(
        'one uppercase letter',
      );
      expect(validatePassword('Abcdef', { strict: true })).toContain(
        'one special character',
      );
      expect(validatePassword('Abcdef!1', { strict: true })).toBe('');
    });
  });

  describe('validateConfirmPassword', () => {
    it('checks confirmation match', () => {
      expect(validateConfirmPassword('Secret1!', '')).toBe(
        'Please confirm your password',
      );
      expect(validateConfirmPassword('Secret1!', 'Secret2!')).toBe(
        'Passwords do not match',
      );
      expect(validateConfirmPassword('Secret1!', 'Secret1!')).toBe('');
    });
  });
});
