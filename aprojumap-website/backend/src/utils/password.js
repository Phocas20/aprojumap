import crypto from 'crypto';

// At least 8 characters, with one letter and one number.
export function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'The password must contain at least 8 characters.';
  if (password.length > 72) return 'The password must not exceed 72 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'The password must contain at least one letter and one number.';
  return null;
}

export const newResetToken = () => crypto.randomBytes(32).toString('hex');
export const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
