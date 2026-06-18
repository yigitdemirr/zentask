import {
  isValidEmail,
  isValidPassword,
  validateCredentials,
  validateTaskTitle,
} from '@/utils/validation';

describe('isValidEmail', () => {
  it('accepts a well-formed email', () => {
    expect(isValidEmail('yigit@example.com')).toBe(true);
  });

  it('rejects malformed emails', () => {
    expect(isValidEmail('yigit@')).toBe(false);
    expect(isValidEmail('plainaddress')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
  });
});

describe('isValidPassword', () => {
  it('requires at least 6 characters', () => {
    expect(isValidPassword('12345')).toBe(false);
    expect(isValidPassword('123456')).toBe(true);
  });
});

describe('validateTaskTitle', () => {
  it('rejects an empty title', () => {
    const result = validateTaskTitle('   ');
    expect(result.valid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('accepts a normal title', () => {
    expect(validateTaskTitle('Buy milk').valid).toBe(true);
  });

  it('rejects a title that is too long', () => {
    const longTitle = 'a'.repeat(200);
    expect(validateTaskTitle(longTitle).valid).toBe(false);
  });
});

describe('validateCredentials', () => {
  it('fails on bad email', () => {
    expect(validateCredentials('bad', 'password').valid).toBe(false);
  });

  it('fails on short password', () => {
    expect(validateCredentials('a@b.com', '123').valid).toBe(false);
  });

  it('passes with valid email and password', () => {
    expect(validateCredentials('a@b.com', 'password').valid).toBe(true);
  });
});
