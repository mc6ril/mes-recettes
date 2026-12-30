export type AuthUser = {
  id: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  hasPassword: boolean;
};

export type SignInForm = { email: string; password: string };

export type SignUpForm = { displayName: string; email: string; password: string; confirmation: string };

export type PasswordChangeForm = { current: string; next: string; confirmation: string };

export type SignUpCredentials = { displayName: string; email: string; password: string };

/** Un compte par e-mail n'accède à l'application qu'une fois son adresse confirmée. */
export const needsEmailVerification = (user: AuthUser): boolean => !user.emailVerified;

/** Prénom : nom du profil, sinon partie locale de l'e-mail, sinon `fallback`. */
export const firstNameOf = (user: AuthUser | null, fallback: string): string =>
  user?.displayName?.trim().split(' ')[0] || user?.email?.split('@')[0] || fallback;
