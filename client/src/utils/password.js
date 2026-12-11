// Mirrors the server password policy (server/src/utils/password.js): everyone
// may use a 6-digit PIN or a password of 8+ characters; admins may also use a
// 4-digit PIN.
export const PASSWORD_HINT = 'A 6-digit PIN, or a password of at least 8 characters';
export const ADMIN_PASSWORD_HINT = `${PASSWORD_HINT} (admins may also use a 4-digit PIN)`;

export const WEAK_PIN_MESSAGE =
  'That PIN is too easy to guess — avoid the same digit repeated or a run like 123456';

/** Same digit repeated (111111) or a straight run up or down (123456, 654321). */
export function isWeakPin(pin) {
  return /^\d{6}$/.test(pin) && (/^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin));
}

export function passwordPolicyError(password, isAdmin) {
  if (/^\d{6}$/.test(password)) return isWeakPin(password) ? WEAK_PIN_MESSAGE : null;
  if (isAdmin && /^\d{4}$/.test(password)) return null;
  if (password.length >= 8) return null;
  return isAdmin
    ? 'Use a 6-digit PIN, or a password of at least 8 characters (admins may also use a 4-digit PIN)'
    : 'Use a 6-digit PIN, or a password of at least 8 characters';
}
