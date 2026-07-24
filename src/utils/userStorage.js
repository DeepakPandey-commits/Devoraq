/**
 * User-Scoped LocalStorage Abstraction & Legacy Data Isolation System
 * All user data is keyed by stable authenticated User ID (e.g., "gh_alexdev" or "gh_deepakpandey-commits").
 */

const LEGACY_KEYS = {
  DSA_PROBLEMS: 'devpulse_dsa_problems',
  ROADMAP_PROGRESS: 'devpulse_roadmap_progress',
  CONNECTED_PLATFORMS: 'devpulse_connected_platforms',
  PRIVACY_SETTINGS: 'devpulse_privacy_settings',
  FEATURED_REPOS: 'devpulse_featured_repos',
};

const LEGACY_MIGRATION_MARKER = 'devpulse_legacy_migration_status';

export function getUserStorageKey(userId, keyName) {
  if (!userId) return null;
  const safeUser = String(userId).toLowerCase().trim();
  return `devpulse:user:${safeUser}:${keyName}`;
}

export function getUserData(userId, keyName, defaultValue = null) {
  if (!userId) return defaultValue;
  const key = getUserStorageKey(userId, keyName);
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      // Auto-purge legacy demo platform handles (alexdev/tourist) from real authenticated user storage
      if (keyName === 'connected_platforms' && parsed && typeof parsed === 'object') {
        const isRealUser = userId !== 'gh_alexdev' && userId !== 'gh_demo';
        if (isRealUser) {
          let modified = false;
          Object.keys(parsed).forEach(pk => {
            if (parsed[pk] && (parsed[pk].username === 'alexdev' || parsed[pk].username === 'tourist')) {
              parsed[pk] = { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' };
              modified = true;
            }
          });
          if (modified) {
            setUserData(userId, 'connected_platforms', parsed);
          }
        }
      }
      return parsed;
    }
    return defaultValue;
  } catch (err) {
    console.warn(`[userStorage] Failed to read ${key}:`, err.message);
    return defaultValue;
  }
}

export function setUserData(userId, keyName, value) {
  if (!userId) return;
  const key = getUserStorageKey(userId, keyName);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[userStorage] Failed to write ${key}:`, err.message);
  }
}

export function removeUserData(userId, keyName) {
  if (!userId) return;
  const key = getUserStorageKey(userId, keyName);
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[userStorage] Failed to remove ${key}:`, err.message);
  }
}

/**
 * Check if unmigrated legacy global data exists in browser
 */
export function hasUnmigratedLegacyData() {
  try {
    const isMigrated = localStorage.getItem(LEGACY_MIGRATION_MARKER);
    if (isMigrated) return false;
    const hasDsa = !!localStorage.getItem(LEGACY_KEYS.DSA_PROBLEMS);
    const hasPlatforms = !!localStorage.getItem(LEGACY_KEYS.CONNECTED_PLATFORMS);
    return hasDsa || hasPlatforms;
  } catch {
    return false;
  }
}

/**
 * Safely migrate legacy browser data to a specific authenticated user account
 */
export function migrateLegacyDataToUser(targetUserId) {
  if (!targetUserId) return false;
  try {
    // 1. Migrate DSA Problems
    const dsaRaw = localStorage.getItem(LEGACY_KEYS.DSA_PROBLEMS);
    if (dsaRaw) {
      setUserData(targetUserId, 'dsa_problems', JSON.parse(dsaRaw));
      localStorage.removeItem(LEGACY_KEYS.DSA_PROBLEMS);
    }

    // 2. Migrate Roadmap Progress
    const roadmapRaw = localStorage.getItem(LEGACY_KEYS.ROADMAP_PROGRESS);
    if (roadmapRaw) {
      setUserData(targetUserId, 'roadmap_progress', JSON.parse(roadmapRaw));
      localStorage.removeItem(LEGACY_KEYS.ROADMAP_PROGRESS);
    }

    // 3. Migrate Connected Platforms
    const platformsRaw = localStorage.getItem(LEGACY_KEYS.CONNECTED_PLATFORMS);
    if (platformsRaw) {
      const parsed = JSON.parse(platformsRaw);
      // Clean out alexdev/tourist handles if migrating to a real account
      if (targetUserId !== 'gh_alexdev' && targetUserId !== 'gh_demo') {
        Object.keys(parsed).forEach(pk => {
          if (parsed[pk] && (parsed[pk].username === 'alexdev' || parsed[pk].username === 'tourist')) {
            parsed[pk] = { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' };
          }
        });
      }
      setUserData(targetUserId, 'connected_platforms', parsed);
      localStorage.removeItem(LEGACY_KEYS.CONNECTED_PLATFORMS);
    }

    // 4. Migrate Privacy & Featured Repos
    const privacyRaw = localStorage.getItem(LEGACY_KEYS.PRIVACY_SETTINGS);
    if (privacyRaw) {
      setUserData(targetUserId, 'privacy_settings', JSON.parse(privacyRaw));
      localStorage.removeItem(LEGACY_KEYS.PRIVACY_SETTINGS);
    }

    const featuredRaw = localStorage.getItem(LEGACY_KEYS.FEATURED_REPOS);
    if (featuredRaw) {
      setUserData(targetUserId, 'featured_repos', JSON.parse(featuredRaw));
      localStorage.removeItem(LEGACY_KEYS.FEATURED_REPOS);
    }

    // Record migration completion
    localStorage.setItem(LEGACY_MIGRATION_MARKER, JSON.stringify({
      migratedTo: targetUserId,
      migratedAt: new Date().toISOString(),
    }));

    return true;
  } catch (err) {
    console.error('[userStorage] Data migration error:', err);
    return false;
  }
}
