/**
 * Per-account wrong-try lock for the sign-in routes: 5 wrong tries lock the
 * account for 5 minutes. Kept on the account record (not in memory) so it
 * holds across server instances; a new password clears it (setPassword).
 */
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 5;

/**
 * Checks a sign-in PIN/password with the lock applied. Returns { ok: true },
 * { ok: false } for a wrong one, or { ok: false, lockedMinutes } while locked.
 */
export async function checkSignInPassword(account, password) {
  if (account.lockedUntil && account.lockedUntil > new Date()) {
    return { ok: false, lockedMinutes: Math.ceil((account.lockedUntil.getTime() - Date.now()) / 60000) };
  }
  const Model = account.constructor;
  if (!(await account.verifyPassword(String(password)))) {
    const failedAttempts = (account.failedAttempts || 0) + 1;
    const update =
      failedAttempts >= MAX_ATTEMPTS
        ? { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000) }
        : { failedAttempts };
    await Model.updateOne({ _id: account._id }, { $set: update });
    return { ok: false };
  }
  if (account.failedAttempts || account.lockedUntil) {
    await Model.updateOne({ _id: account._id }, { $set: { failedAttempts: 0, lockedUntil: null } });
  }
  return { ok: true };
}

export function lockedMessage(minutes) {
  return `Too many attempts. Try again in ${minutes} minute(s)`;
}
