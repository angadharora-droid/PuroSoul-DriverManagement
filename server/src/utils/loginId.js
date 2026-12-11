import { httpError } from '../middleware/error.js';

/**
 * Login IDs an admin sets per account, so people can sign in without typing a
 * mobile number or email. Always starts with a letter, so it can never look
 * like an email or a mobile number — the sign-in routes tell them apart by
 * shape. Stored trimmed and lowercase; unique within each role's collection.
 */
export const LOGIN_ID_PATTERN = /^[a-z][a-z0-9._-]{2,29}$/;
export const LOGIN_ID_MESSAGE =
  'Login ID: 3 to 30 letters, numbers, dots, dashes or underscores, starting with a letter (for example rakesh.k).';
export const LOGIN_ID_TAKEN = 'That login ID is already taken.';

/** Schema setter: trimmed + lowercased by the schema; '' / null are unset, never stored. */
export function dropEmptyLoginId(v) {
  return typeof v === 'string' && v.trim() ? v : undefined;
}

/** True when a sign-in identifier should be looked up as a login ID. */
export function looksLikeLoginId(raw) {
  return /^[a-z]/i.test(raw) && !raw.includes('@');
}

/**
 * Applies an admin-entered login ID to an account document: sets it, or clears
 * it when blank. Throws a 400 for a bad format and a 409 when another account
 * of the same role already has it.
 */
export async function applyLoginId(account, raw) {
  const loginId = String(raw ?? '').trim().toLowerCase();
  if (!loginId) {
    account.loginId = undefined;
    return;
  }
  if (!LOGIN_ID_PATTERN.test(loginId)) throw httpError(400, LOGIN_ID_MESSAGE);
  if (await account.constructor.exists({ loginId, _id: { $ne: account._id } })) throw httpError(409, LOGIN_ID_TAKEN);
  account.loginId = loginId;
}
