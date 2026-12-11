export const WEAK_PIN_MESSAGE =
  'That PIN is too easy to guess — avoid the same digit repeated or a run like 123456';

/** Same digit repeated (111111) or a straight run up or down (123456, 654321). */
function isWeakPin(pin) {
  return /^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin);
}

/**
 * Password policy by account role. Everyone may use a 6-digit PIN or a normal
 * password of 8+ characters; admins may also use a 4-digit PIN. A PIN is
 * stored and checked exactly like a password.
 * Returns an error message, or null when the password is acceptable.
 */
export function passwordPolicyError(password, role) {
  const pwd = String(password);
  if (/^\d{6}$/.test(pwd)) return isWeakPin(pwd) ? WEAK_PIN_MESSAGE : null;
  if (role === 'admin' && /^\d{4}$/.test(pwd)) return null;
  if (pwd.length >= 8) return null;
  return role === 'admin'
    ? 'Use a 6-digit PIN, or a password of at least 8 characters (admins may also use a 4-digit PIN)'
    : 'Use a 6-digit PIN, or a password of at least 8 characters';
}
