// Mirrors the server login ID rule (server/src/utils/loginId.js): optional,
// 3-30 small letters, digits, dot, underscore or hyphen, starting with a letter.
// Entered text is trimmed and lowercased first, so "Rakesh.K" becomes "rakesh.k".
export const LOGIN_ID_MESSAGE =
  'Login ID: 3 to 30 letters, numbers, dots, dashes or underscores, starting with a letter (for example rakesh.k).';

export function normalizeLoginId(value) {
  return String(value ?? '').trim().toLowerCase();
}

/** Error message for an entered login ID, or null when it is fine (blank clears it). */
export function loginIdError(value) {
  const id = normalizeLoginId(value);
  return !id || /^[a-z][a-z0-9._-]{2,29}$/.test(id) ? null : LOGIN_ID_MESSAGE;
}
