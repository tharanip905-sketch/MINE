const PREFIX = 'our_little_universe_';

export const STORAGE_KEYS = {
  WELCOME_NOTE: `${PREFIX}welcome_note`,
  STORY: `${PREFIX}story_v2`,
  MEMORIES: `${PREFIX}memories_v2`,
  LETTERS: `${PREFIX}letters_tanglish_v1`,
  REASONS_CUSTOM: `${PREFIX}reasons_custom`,
  REASONS_OPENED: `${PREFIX}reasons_opened`,
  SPECIAL_DATES: `${PREFIX}special_dates_v2`,
  SURPRISES: `${PREFIX}surprises_v3`,
  SURPRISES_OPENED: `${PREFIX}surprises_opened_v2`,
  FOREVER_NOTE: `${PREFIX}forever_note`,
  WISHES: `${PREFIX}cosmic_wishes`,
};

/**
 * Safely reads and parses JSON from localStorage (preferences & non-secret UI data only).
 * Auth tokens and secrets are never stored in localStorage.
 */
export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED';
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage is full. Try removing an older photo or using a smaller image.'
        : 'Unable to save changes to browser storage.',
    };
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors in restricted browser modes
  }
}
