import React, { createContext, useContext, useState, useEffect } from 'react';
import { getPlatformAdapter } from '../services/platformAdapters/platformRegistry';
import { useToast } from './ToastContext';
import { useUser } from './UserContext';
import { getUserData, setUserData } from '../utils/userStorage';
import { API_BASE } from '../config';

const PlatformContext = createContext();

export const DISCONNECTED_PLATFORMS = {
  neetcode: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
  leetcode: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
  codeforces: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
  gfg: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
  hackerrank: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
  codechef: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
  atcoder: { username: '', status: 'Not Connected', lastSyncedAt: null, solvedCount: 0, currentStreak: 0, bestStreak: 0, ranking: 'Unrated' },
};

export function PlatformProvider({ children, onAutoAddProblems }) {
  const { user, dbState, syncUserStateToDb } = useUser();
  const userId = user?.id || null;

  // Compute initial platforms scoped strictly to active userId
  const [platforms, setPlatforms] = useState(() => {
    if (dbState?.platforms && Object.keys(dbState.platforms).length > 0) {
      return { ...DISCONNECTED_PLATFORMS, ...dbState.platforms };
    }
    if (!userId) return DISCONNECTED_PLATFORMS;
    return getUserData(userId, 'connected_platforms', DISCONNECTED_PLATFORMS);
  });

  const [syncingMap, setSyncingMap] = useState({});
  const { addToast } = useToast();

  // Hydrate from PostgreSQL dbState when loaded
  useEffect(() => {
    if (dbState?.platforms && Object.keys(dbState.platforms).length > 0) {
      setPlatforms(prev => ({
        ...DISCONNECTED_PLATFORMS,
        ...dbState.platforms,
      }));
    } else if (userId) {
      const loadedData = getUserData(userId, 'connected_platforms', DISCONNECTED_PLATFORMS);
      setPlatforms(loadedData);
    } else {
      setPlatforms(DISCONNECTED_PLATFORMS);
    }
  }, [dbState, userId]);

  // Persist platform changes to PostgreSQL and local backup
  const persistPlatforms = (updatedPlatforms) => {
    setPlatforms(updatedPlatforms);
    if (userId) {
      setUserData(userId, 'connected_platforms', updatedPlatforms);
      syncUserStateToDb({ platforms: updatedPlatforms });
    }
  };

  const updateProfileSnapshot = (platformId, snapshotData) => {
    const updated = {
      ...platforms,
      [platformId]: {
        ...(platforms[platformId] || {}),
        ...snapshotData,
        status: 'Connected',
        lastSyncedAt: new Date().toISOString(),
        provenance: {
          source: `${platformId.toUpperCase()} Profile Snapshot`,
          sourceType: 'Manually Provided',
          lastUpdated: new Date().toISOString(),
        }
      }
    };
    persistPlatforms(updated);
    addToast(`Updated ${platformId.toUpperCase()} profile snapshot statistics!`, 'success');
  };

  const connectPlatform = async (platformId, username) => {
    if (!username || !username.trim()) return;
    const cleanUser = username.replace(/^@+/, '').trim();
    setSyncingMap(prev => ({ ...prev, [platformId]: true }));

    const adapter = getPlatformAdapter(platformId);
    const supportsAuto = adapter?.capabilities?.supportsProfileSync || false;

    if (!supportsAuto) {
      // Connect manually for platforms without automatic sync support (like NeetCode)
      const existing = platforms[platformId] || {};
      const updated = {
        ...platforms,
        [platformId]: {
          username: cleanUser,
          status: 'Connected',
          lastSyncedAt: new Date().toISOString(),
          solvedCount: existing.solvedCount || 0,
          easySolved: existing.easySolved || 0,
          mediumSolved: existing.mediumSolved || 0,
          hardSolved: existing.hardSolved || 0,
          ranking: existing.ranking || 'Connected',
          provenance: {
            source: `${platformId.toUpperCase()} Snapshot`,
            sourceType: 'Manually Provided',
            lastUpdated: new Date().toISOString(),
          }
        }
      };
      persistPlatforms(updated);
      setSyncingMap(prev => ({ ...prev, [platformId]: false }));
      addToast(`Connected ${platformId.toUpperCase()} profile (@${cleanUser}). Note: Automatic sync is unavailable. Please update stats manually or import/reconcile progress.`, 'info');
      return;
    }

    try {
      const targetPlatforms = {
        ...platforms,
        [platformId]: {
          username: cleanUser,
          status: 'Connected',
          solvedCount: platforms[platformId]?.solvedCount || 0,
        }
      };

      const response = await fetch(`${API_BASE}/sync/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedPlatforms: targetPlatforms }),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (data.updatedPlatforms && data.updatedPlatforms[platformId]) {
          const updated = {
            ...platforms,
            ...data.updatedPlatforms,
          };
          persistPlatforms(updated);
          if (data.newlyFetchedProblems && data.newlyFetchedProblems.length > 0 && onAutoAddProblems) {
            onAutoAddProblems(data.newlyFetchedProblems);
          }
          addToast(`Connected & synced ${platformId.toUpperCase()} profile (@${cleanUser})`, 'success');
          return;
        }
      }

      // If response is not ok, extract message and throw error
      const errorData = response.status !== 200 ? await response.json().catch(() => ({})) : {};
      throw new Error(errorData.error || `Server returned status ${response.status}`);

    } catch (err) {
      console.warn(`[PlatformContext] Sync warning for ${platformId}:`, err.message);
      const existing = platforms[platformId] || {};
      const updated = {
        ...platforms,
        [platformId]: {
          username: existing.username || cleanUser,
          status: 'Connected',
          lastSyncedAt: existing.lastSyncedAt || new Date().toISOString(),
          solvedCount: existing.solvedCount || 0,
          easySolved: existing.easySolved || 0,
          mediumSolved: existing.mediumSolved || 0,
          hardSolved: existing.hardSolved || 0,
          ranking: existing.ranking || 'Connected',
          provenance: {
            source: `${platformId.toUpperCase()} Profile`,
            sourceType: `Sync warning: ${err.message}`,
            lastUpdated: new Date().toISOString(),
          }
        }
      };
      persistPlatforms(updated);
      addToast(`Connected ${platformId.toUpperCase()} (@${cleanUser}) — displaying saved verified data.`, 'warning');
    } finally {
      setSyncingMap(prev => ({ ...prev, [platformId]: false }));
    }
  };

  const disconnectPlatform = (platformId) => {
    const updated = {
      ...platforms,
      [platformId]: {
        username: '',
        status: 'Not Connected',
        lastSyncedAt: null,
        solvedCount: 0,
        currentStreak: 0,
        bestStreak: 0,
        ranking: 'Unrated',
      }
    };
    persistPlatforms(updated);
    addToast(`Disconnected ${platformId.toUpperCase()}`, 'info');
  };

  const syncPlatform = async (platformId) => {
    const p = platforms[platformId];
    if (!p || !p.username) return;

    const adapter = getPlatformAdapter(platformId);
    const supportsAuto = adapter?.capabilities?.supportsProfileSync || false;

    if (!supportsAuto) {
      addToast(`Automatic synchronization is unavailable for ${platformId.toUpperCase()}. Please use 'Import / Reconcile' or update your snapshot manually.`, 'warning');
      return;
    }

    await connectPlatform(platformId, p.username);
  };

  const syncAllPlatforms = async () => {
    addToast('Syncing all connected platform profiles...', 'info');
    try {
      const response = await fetch(`${API_BASE}/sync/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedPlatforms: platforms }),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (data.updatedPlatforms) {
          setPlatforms(data.updatedPlatforms);
          if (data.newlyFetchedProblems && data.newlyFetchedProblems.length > 0 && onAutoAddProblems) {
            onAutoAddProblems(data.newlyFetchedProblems);
          }
          addToast('Sync completed across connected platforms!', 'success');
          return;
        }
      }
    } catch (err) {
      console.warn('[PlatformContext] Backend sync API warning:', err.message);
    }

    // Fallback sync iteration
    for (const [key, val] of Object.entries(platforms)) {
      if (val.username) {
        await syncPlatform(key);
      }
    }
  };

  return (
    <PlatformContext.Provider
      value={{
        platforms,
        syncingMap,
        connectPlatform,
        disconnectPlatform,
        syncPlatform,
        syncAllPlatforms,
        updateProfileSnapshot,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatforms() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatforms must be used within a PlatformProvider');
  }
  return context;
}
