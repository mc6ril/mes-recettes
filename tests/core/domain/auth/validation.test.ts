import { validateSignIn, validateSignUp } from '@/core/domain/auth/validation';

const form = {
  displayName: ' Jean ',
  email: 'Jean.D@Exemple.fr ',
  password: 'secret-123',
  confirmation: 'secret-123',
};

describe('validation', () => {
  it('normalise prénom et adresse', () => {
    expect(validateSignUp(form)).toEqual({
      ok: true,
      value: { displayName: 'Jean', email: 'jean.d@exemple.fr', password: 'secret-123' },
    });
  });

  it.each([
    [{ ...form, displayName: ' ' }, 'auth-name-empty'],
    [{ ...form, email: 'jean' }, 'auth-email-invalid'],
    [{ ...form, password: 'court', confirmation: 'court' }, 'auth-password-too-short'],
    [{ ...form, confirmation: 'autre-chose' }, 'auth-password-mismatch'],
  ])('refuse une inscription incomplète', (invalid, code) => {
    expect(validateSignUp(invalid)).toEqual({ ok: false, error: { code } });
  });

  it('exige un mot de passe à la connexion', () => {
    expect(validateSignIn({ email: 'a@b.fr', password: '' })).toEqual({
      ok: false,
      error: { code: 'auth-password-empty' },
    });
  });
});
