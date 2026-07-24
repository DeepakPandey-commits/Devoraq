import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';
import { API_BASE } from '../config';
import { fetchGitHubData, DEMO_GITHUB_DATA } from '../services/githubApi';
import { calculateDevPulseScore } from '../utils/scoreCalculator';
import { getUserData, setUserData, hasUnmigratedLegacyData, migrateLegacyDataToUser } from '../utils/userStorage';

const UserContext = createContext();

const DEFAULT_PRIVACY_SETTINGS = {
  isPublic: false, // PRIVATE BY DEFAULT
  shareDevCard: false,
  showDsaPublicly: false,
  showGithubPublicly: false,
};

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('devpulse_authenticated_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const userId = user?.id || null;

  const [privacySettings, setPrivacySettings] = useState(() => {
    if (!userId) return DEFAULT_PRIVACY_SETTINGS;
    return getUserData(userId, 'privacy_settings', DEFAULT_PRIVACY_SETTINGS);
  });

  const [featuredRepoIds, setFeaturedRepoIds] = useState(() => {
    if (!userId) return [];
    return getUserData(userId, 'featured_repos', []);
  });

  const [githubData, setGithubData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [hasLegacyData, setHasLegacyData] = useState(hasUnmigratedLegacyData());
  const { addToast } = useToast();

  // Re-initialize scoped states when user identity changes
  useEffect(() => {
    if (!userId) {
      setPrivacySettings(DEFAULT_PRIVACY_SETTINGS);
      setFeaturedRepoIds([]);
      setGithubData(null);
      return;
    }
    setPrivacySettings(getUserData(userId, 'privacy_settings', DEFAULT_PRIVACY_SETTINGS));
    setFeaturedRepoIds(getUserData(userId, 'featured_repos', []));
  }, [userId]);

  // Persist user session & scoped settings
  useEffect(() => {
    if (user) {
      localStorage.setItem('devpulse_authenticated_user', JSON.stringify(user));
      setUserData(user.id, 'privacy_settings', privacySettings);
      setUserData(user.id, 'featured_repos', featuredRepoIds);
    } else {
      localStorage.removeItem('devpulse_authenticated_user');
    }
  }, [user, privacySettings, featuredRepoIds]);

  const toggleFeaturedRepo = (repoId) => {
    setFeaturedRepoIds(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      if (safePrev.includes(repoId)) {
        return safePrev.filter(id => id !== repoId);
      }
      return [...safePrev, repoId];
    });
  };

  // One-time Legacy Data Migration Prompt Action
  const handleMigrateLegacyData = () => {
    if (!user || !user.id) return;
    const success = migrateLegacyDataToUser(user.id);
    if (success) {
      setHasLegacyData(false);
      addToast(`Migrated existing browser DSA & platform data to @${user.username}`, 'success');
      window.location.reload();
    } else {
      addToast('Migration failed or no data found', 'error');
    }
  };

  // Load GitHub Public Data
  const loadUserData = async (targetUsername) => {
    const handleToFetch = targetUsername || user?.username;
    if (!handleToFetch) return;

    setLoading(true);
    setError(null);
    try {
      const data = await fetchGitHubData(handleToFetch);
      setGithubData(data);
    } catch (err) {
      console.warn(`[UserContext] Error fetching GitHub data for ${handleToFetch}:`, err.message);
      setError(err.message);
      if (handleToFetch === 'demo') {
        setGithubData(DEMO_GITHUB_DATA);
      } else {
        setGithubData({
          isDemo: false,
          profile: { login: handleToFetch, name: handleToFetch, public_repos: 0, followers: 0 },
          repos: [],
          events: [],
          languages: {},
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.username) {
      loadUserData(user.username);
    }
  }, [user?.username]);

  // Calculate Devoraq Score helper
  const getDevoraqScore = (dsaData) => {
    return calculateDevPulseScore(githubData, dsaData || { problems: [] });
  };
  const getDevPulseScore = getDevoraqScore;

  const [dbState, setDbState] = useState(null);
  const [isDbLoaded, setIsDbLoaded] = useState(false);

  const fetchDbState = async () => {
    try {
      const res = await fetch(`${API_BASE}/user/state`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.dbState) {
          setDbState(data.dbState);
          if (data.dbState.privacySettings) setPrivacySettings(data.dbState.privacySettings);
          if (data.dbState.featuredRepoIds) setFeaturedRepoIds(data.dbState.featuredRepoIds);
          setIsDbLoaded(true);
          return data.dbState;
        }
      }
    } catch (err) {
      console.warn('[UserContext] Error fetching database state:', err.message);
    }
    setIsDbLoaded(true);
    return null;
  };

  const syncUserStateToDb = async (statePayload) => {
    try {
      await fetch(`${API_BASE}/user/state/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(statePayload),
        credentials: 'include',
      });
    } catch (err) {
      console.warn('[UserContext] Error syncing state to database:', err.message);
    }
  };

  // Check auth session on startup and ensure frontend and backend session sync
  useEffect(() => {
    async function checkAuthSession() {
      setIsLoadingAuth(true);
      try {
        const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setUser(data.user);
            if (data.user.privacySettings) setPrivacySettings(data.user.privacySettings);
            setIsLoadingAuth(false);
            fetchDbState();
            return;
          }
        }
      } catch (err) {
        console.warn('Backend server session check warning:', err.message);
      }

      // Auto-heal backend session if localStorage contains an authenticated user
      const savedUserStr = localStorage.getItem('devpulse_authenticated_user');
      if (savedUserStr) {
        try {
          const savedUser = JSON.parse(savedUserStr);
          if (savedUser && savedUser.username) {
            const loginRes = await fetch(`${API_BASE}/auth/github-login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: savedUser.username }),
              credentials: 'include',
            });
            if (loginRes.ok) {
              const loginData = await loginRes.json();
              if (loginData.success && loginData.user) {
                setUser(loginData.user);
                setIsLoadingAuth(false);
                fetchDbState();
                return;
              }
            }
          }
        } catch (err) {
          console.warn('Backend session auto-reconnect warning:', err.message);
        }
      }

      // If session cannot be authenticated or established, clear stale local state
      setUser(null);
      setIsLoadingAuth(false);
      setIsDbLoaded(true);
    }
    checkAuthSession();
  }, []);

  // Login with GitHub
  const loginWithGithub = async (usernameInput) => {
    if (!usernameInput || !usernameInput.trim()) {
      throw new Error('GitHub username required');
    }
    const cleanHandle = usernameInput.trim();
    try {
      const res = await fetch(`${API_BASE}/auth/github-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanHandle }),
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        addToast(`Authenticated as @${data.user.username} via GitHub`, 'success');
        return data.user;
      }
      throw new Error(data.error || 'Login failed');
    } catch (err) {
      // Local fallback with stable numeric/unique user ID
      const fallbackUser = {
        id: `gh_${cleanHandle.toLowerCase()}`,
        githubId: `gh_id_${cleanHandle.toLowerCase()}`,
        username: cleanHandle,
        name: cleanHandle,
        avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
        email: `${cleanHandle.toLowerCase()}@developer.io`,
        emailVerified: false,
        maskedEmail: `${cleanHandle[0]}***@developer.io`,
        isPublic: false,
      };
      setUser(fallbackUser);
      addToast(`Authenticated as @${fallbackUser.username} (Offline Mode)`, 'success');
      return fallbackUser;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
    } catch (err) {
      console.warn('Backend logout failed:', err.message);
    }
    setUser(null);
    setPrivacySettings(DEFAULT_PRIVACY_SETTINGS);
    setFeaturedRepoIds([]);
    setGithubData(null);
    addToast('Signed out of Devoraq', 'info');
  };

  // Request Email OTP
  const requestEmailOtp = async (email) => {
    try {
      const res = await fetch(`${API_BASE}/auth/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Sent 6-digit OTP code to ${data.maskedEmail}`, 'info');
        return data;
      }
      throw new Error(data.error || 'Failed to send OTP');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Verify Email OTP
  const verifyEmailOtp = async (email, otp) => {
    try {
      const res = await fetch(`${API_BASE}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        addToast('Email verified successfully!', 'success');
        return true;
      }
      throw new Error(data.error || 'Invalid OTP code');
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  // Update Privacy Settings
  const updatePrivacySettings = async (newSettings) => {
    const updated = { ...privacySettings, ...newSettings };
    setPrivacySettings(updated);

    try {
      await fetch(`${API_BASE}/user/privacy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
        credentials: 'include',
      });
    } catch {
      // offline fallback
    }

    addToast('Privacy settings updated', 'success');
  };

  return (
    <UserContext.Provider
      value={{
        user,
        username: user?.username || '',
        isAuthenticated: !!user,
        isLoadingAuth,
        dbState,
        isDbLoaded,
        fetchDbState,
        syncUserStateToDb,
        privacySettings,
        githubData,
        loading,
        error,
        featuredRepoIds,
        toggleFeaturedRepo,
        hasLegacyData,
        handleMigrateLegacyData,
        loadUserData,
        getDevoraqScore,
        getDevPulseScore,
        loginWithGithub,
        logout,
        requestEmailOtp,
        verifyEmailOtp,
        updatePrivacySettings,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
