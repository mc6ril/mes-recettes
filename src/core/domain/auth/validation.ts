import { fail, ok, type Result } from '@/core/shared/errors';
import type { PasswordChangeForm, SignInForm, SignUpCredentials, SignUpForm } from './model';

export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email: string): Result<string> => {
  const normalized = email.trim().toLowerCase();
  return EMAIL_PATTERN.test(normalized) ? ok(normalized) : fail('auth-email-invalid');
};

export const validateSignIn = ({ email, password }: SignInForm): Result<SignInForm> => {
  const validEmail = validateEmail(email);
  if (!validEmail.ok) {
    return validEmail;
  }
  return password ? ok({ email: validEmail.value, password }) : fail('auth-password-empty');
};

const validateNewPassword = (password: string, confirmation: string): Result<string> => {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return fail('auth-password-too-short');
  }
  return password === confirmation ? ok(password) : fail('auth-password-mismatch');
};

export const validatePasswordChange = (form: PasswordChangeForm): Result<string> =>
  form.current ? validateNewPassword(form.next, form.confirmation) : fail('auth-password-empty');

export const validateSignUp = (form: SignUpForm): Result<SignUpCredentials> => {
  const displayName = form.displayName.trim();
  if (!displayName) {
    return fail('auth-name-empty');
  }
  const validEmail = validateEmail(form.email);
  if (!validEmail.ok) {
    return validEmail;
  }
  const password = validateNewPassword(form.password, form.confirmation);
  return password.ok ? ok({ displayName, email: validEmail.value, password: password.value }) : password;
};
