const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

export const validateRequired = (
  value: string,
  fieldName = 'This field',
): string => {
  if (!value || !value.trim()) {
    return `${fieldName} is required`;
  }
  return '';
};

export const validateEmail = (email: string): string => {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email is required';
  }
  if (!trimmed.includes('@')) {
    return 'Please include "@" in your email address';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address';
  }
  return '';
};

export const validatePassword = (
  password: string,
  options: { strict?: boolean; minLength?: number } = {},
): string => {
  const { strict = false, minLength = 6 } = options;

  if (!password) {
    return 'Password is required';
  }

  if (!strict) {
    if (password.length < minLength) {
      return `Min ${minLength} characters`;
    }
    return '';
  }

  const missing: string[] = [];
  if (password.length < minLength) {
    missing.push(`${minLength} characters`);
  }
  if (!/[A-Z]/.test(password)) {
    missing.push('one uppercase letter');
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    missing.push('one special character');
  }

  if (missing.length > 0) {
    return `Password must include: ${missing.join(', ')}`;
  }

  return '';
};

export const validateConfirmPassword = (
  password: string,
  confirmPassword: string,
): string => {
  if (!confirmPassword) {
    return 'Please confirm your password';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return '';
};
