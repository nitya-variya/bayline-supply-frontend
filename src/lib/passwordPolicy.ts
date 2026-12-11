export const MIN_PASSWORD_LENGTH = 12;

/**
 * Client-side feedback only. The WordPress API enforces the same minimum,
 * because browser checks can always be bypassed.
 */
export function validateNewPassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }

  return null;
}
