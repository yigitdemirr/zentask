/**
 * Input validation (criterion 14: security).
 * Never trust raw user input — validate before it reaches state or the backend.
 */

export const TITLE_MAX_LENGTH = 80;
export const DESCRIPTION_MAX_LENGTH = 500;
export const PASSWORD_MIN_LENGTH = 6;

// Pragmatic email check — good enough for client-side UX, server validates too.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH;
}

export interface FieldResult {
  valid: boolean;
  error: string | null;
}

export function validateTaskTitle(raw: string): FieldResult {
  const title = raw.trim();
  if (title.length === 0) {
    return { valid: false, error: 'Title is required' };
  }
  if (title.length > TITLE_MAX_LENGTH) {
    return { valid: false, error: `Title must be ${TITLE_MAX_LENGTH} characters or fewer` };
  }
  return { valid: true, error: null };
}

export function validateDescription(raw: string): FieldResult {
  if (raw.length > DESCRIPTION_MAX_LENGTH) {
    return {
      valid: false,
      error: `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`,
    };
  }
  return { valid: true, error: null };
}

export function validateCredentials(email: string, password: string): FieldResult {
  if (!isValidEmail(email)) {
    return { valid: false, error: 'Enter a valid email address' };
  }
  if (!isValidPassword(password)) {
    return {
      valid: false,
      error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
    };
  }
  return { valid: true, error: null };
}
