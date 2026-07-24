import React, { createContext, useContext, useState, useEffect } from 'react';
import { calculateXp, getCurrentLevel, getUnlockedBadges } from '../utils/gamification';
import { evaluateNeetCodeRoadmapsWithUserProgress } from '../services/neetcodeRoadmap';
import { deduplicateProblems, mergeDuplicateProblems } from '../utils/deduplication';
import { calculateDevPulseScore } from '../utils/scoreCalculator';
import { useUser } from './UserContext';
import { getUserData, setUserData } from '../utils/userStorage';

const DsaContext = createContext();

export const INITIAL_DEMO_PROBLEMS = [
  {
    id: "p1",
    name: "Two Sum",
    platform: "LeetCode",
    sourcePlatform: "LeetCode",
    canonicalPlatform: "LeetCode",
    difficulty: "Easy",
    topic: "Arrays & Hashing",
    url: "https://leetcode.com/problems/two-sum/",
    dateSolved: new Date(Date.now() - 86400000 * 5).toISOString().slice(0, 10),
    syncMethod: "Manually Tracked",
  },
  {
    id: "p2",
    name: "Valid Anagram",
    platform: "LeetCode",
    sourcePlatform: "LeetCode",
    canonicalPlatform: "LeetCode",
    difficulty: "Easy",
    topic: "Arrays & Hashing",
    url: "https://leetcode.com/problems/valid-anagram/",
    dateSolved: new Date(Date.now() - 86400000 * 4).toISOString().slice(0, 10),
    syncMethod: "Manually Tracked",
  },
  {
    id: "p3",
    name: "Container With Most Water",
    platform: "NeetCode",
    sourcePlatform: "NeetCode",
    canonicalPlatform: "LeetCode",
    difficulty: "Medium",
    topic: "Two Pointers",
    url: "https://leetcode.com/problems/container-with-most-water/",
    dateSolved: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
    syncMethod: "Roadmap Match",
  },
  {
    id: "p4",
    name: "Longest Substring Without Repeating Characters",
    platform: "LeetCode",
    sourcePlatform: "LeetCode",
    canonicalPlatform: "LeetCode",
    difficulty: "Medium",
    topic: "Sliding Window",
    url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    dateSolved: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
    syncMethod: "Manually Tracked",
  },
  {
    id: "p5",
    name: "Merge k Sorted Lists",
    platform: "LeetCode",
    sourcePlatform: "LeetCode",
    canonicalPlatform: "LeetCode",
    difficulty: "Hard",
    topic: "Linked List",
    url: "https://leetcode.com/problems/merge-k-sorted-lists/",
    dateSolved: new Date(Date.now() - 86400000 * 1).toISOString().slice(0, 10),
    syncMethod: "Manually Tracked",
  },
  {
    id: "p6",
    name: "Watermelon (4A)",
    platform: "Codeforces",
    sourcePlatform: "Codeforces",
    canonicalPlatform: "Codeforces",
    difficulty: "Easy",
    topic: "Brute Force",
    url: "https://codeforces.com/problemset/problem/4/A",
    dateSolved: new Date().toISOString().slice(0, 10),
    syncMethod: "Automatically Synced",
  }
];

export function DsaProvider({ children }) {
  const { user, dbState, syncUserStateToDb } = useUser();
  const userId = user?.id || null;

  // 1. Scoped Problems State
  const [problems, setProblems] = useState(() => {
    if (Array.isArray(dbState?.problems) && dbState.problems.length > 0) {
      return dbState.problems;
    }
    if (!userId) return [];
    const defaultVal = userId === 'gh_demo' ? INITIAL_DEMO_PROBLEMS : [];
    return getUserData(userId, 'dsa_problems', defaultVal);
  });

  // 2. Scoped Roadmap Progress State
  const [roadmapProgress, setRoadmapProgress] = useState(() => {
    if (dbState?.roadmapProgress && Object.keys(dbState.roadmapProgress).length > 0) {
      return dbState.roadmapProgress;
    }
    if (!userId) return {};
    return getUserData(userId, 'roadmap_progress', {});
  });

  // 3. Scoped Active Roadmaps State
  const [activeRoadmapIds, setActiveRoadmapIds] = useState(() => {
    if (!userId) return [];
    return getUserData(userId, 'active_roadmap_ids', []);
  });

  // 4. Scoped Custom Roadmaps State
  const [customRoadmaps, setCustomRoadmaps] = useState(() => {
    if (!userId) return [];
    return getUserData(userId, 'custom_roadmaps', []);
  });

  // Hydrate from PostgreSQL dbState when loaded
  useEffect(() => {
    if (Array.isArray(dbState?.problems)) {
      setProblems(dbState.problems);
    } else if (userId) {
      const defaultVal = userId === 'gh_demo' ? INITIAL_DEMO_PROBLEMS : [];
      setProblems(getUserData(userId, 'dsa_problems', defaultVal));
    } else {
      setProblems([]);
    }

    if (dbState?.roadmapProgress) {
      setRoadmapProgress(dbState.roadmapProgress);
    } else if (userId) {
      setRoadmapProgress(getUserData(userId, 'roadmap_progress', {}));
    } else {
      setRoadmapProgress({});
    }
  }, [dbState, userId]);

  // Persist problems & roadmap state to PostgreSQL and local backup
  useEffect(() => {
    if (userId) {
      setUserData(userId, 'dsa_problems', problems);
      setUserData(userId, 'roadmap_progress', roadmapProgress);
      setUserData(userId, 'active_roadmap_ids', activeRoadmapIds);
      setUserData(userId, 'custom_roadmaps', customRoadmaps);
      syncUserStateToDb({ problems, roadmapProgress });
    }
  }, [userId, problems, roadmapProgress, activeRoadmapIds, customRoadmaps]);

  // Deduplicated Unique Problems List
  const uniqueProblems = deduplicateProblems(problems);

  // Evaluate NeetCode / Blind 75 Roadmap Progress
  const neetcodeStats = evaluateNeetCodeRoadmapsWithUserProgress(roadmapProgress, uniqueProblems);

  // Toggle Roadmap Activation
  const toggleRoadmapActive = (roadmapId) => {
    setActiveRoadmapIds(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      if (safePrev.includes(roadmapId)) {
        return safePrev.filter(id => id !== roadmapId);
      }
      return [...safePrev, roadmapId];
    });
  };

  // Add Custom Roadmap
  const addCustomRoadmap = (newRoadmap) => {
    const roadmapWithId = {
      ...newRoadmap,
      id: newRoadmap.id || `custom_${Date.now()}`,
      createdAt: new Date().toISOString(),
      problemIds: newRoadmap.problemIds || [],
    };
    setCustomRoadmaps(prev => [roadmapWithId, ...prev]);
    setActiveRoadmapIds(prev => Array.from(new Set([...prev, roadmapWithId.id])));
  };

  // Delete Custom Roadmap
  const deleteCustomRoadmap = (roadmapId) => {
    setCustomRoadmaps(prev => prev.filter(r => r.id !== roadmapId));
    setActiveRoadmapIds(prev => prev.filter(id => id !== roadmapId));
  };

  // Update Individual Roadmap Problem Status
  const updateRoadmapProblemProgress = (canonicalId, status = 'solved', source = 'User Action', sourceType = 'Manual Selection') => {
    setRoadmapProgress(prev => ({
      ...prev,
      [canonicalId]: {
        canonicalId,
        status,
        source,
        sourceType,
        lastUpdated: new Date().toISOString().slice(0, 10),
      }
    }));
  };

  // Bulk Update Roadmap Category Progress
  const bulkUpdateCategoryProgress = (categoryName, problemStatusMap = {}) => {
    setRoadmapProgress(prev => {
      const updated = { ...prev };
      Object.entries(problemStatusMap).forEach(([canonId, status]) => {
        updated[canonId] = {
          canonicalId: canonId,
          status,
          source: 'NeetCode Import',
          sourceType: 'Bulk Category Update',
          lastUpdated: new Date().toISOString().slice(0, 10),
        };
      });
      return updated;
    });
  };

  // Bulk Import Matched Canonical Items
  const importRoadmapProgress = (canonicalItems = [], sourceName = 'Import') => {
    setRoadmapProgress(prev => {
      const updated = { ...prev };
      canonicalItems.forEach(item => {
        updated[item.id] = {
          canonicalId: item.id,
          status: 'solved',
          source: sourceName,
          sourceType: 'NeetCode Import',
          lastUpdated: new Date().toISOString().slice(0, 10),
        };
      });
      return updated;
    });
  };

  // Calculate Streaks
  const calculateStreaks = (problemList) => {
    if (!problemList.length) return { currentStreak: 0, longestStreak: 0 };
    
    const dates = Array.from(new Set(problemList.map(p => p.dateSolved)))
      .sort((a, b) => new Date(b) - new Date(a));

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const todayStr = new Date().toISOString().slice(0, 10);
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const isStreakActive = dates.includes(todayStr) || dates.includes(yesterdayStr);

    let prevDate = null;
    dates.forEach(dStr => {
      const d = new Date(dStr);
      if (!prevDate) {
        tempStreak = 1;
      } else {
        const diffDays = Math.round((prevDate - d) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak += 1;
        } else {
          if (tempStreak > longestStreak) longestStreak = tempStreak;
          tempStreak = 1;
        }
      }
      prevDate = d;
    });

    if (tempStreak > longestStreak) longestStreak = tempStreak;
    currentStreak = isStreakActive ? tempStreak : 0;

    return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
  };

  const streaks = calculateStreaks(uniqueProblems);

  // Gamification stats using deduplicated problems
  const totalXp = calculateXp(uniqueProblems, 2);
  const levelInfo = getCurrentLevel(totalXp);
  const badges = getUnlockedBadges(uniqueProblems, streaks.currentStreak);

  // Score Calculator Helper
  const getDevoraqScore = (githubDataArg) => {
    return calculateDevPulseScore(githubDataArg || null, { problems: uniqueProblems, currentStreak: streaks.currentStreak });
  };
  const getDevPulseScore = getDevoraqScore;

  // CRUD Actions
  const addProblem = (newProblem) => {
    const problemWithId = {
      ...newProblem,
      id: newProblem.id || (Date.now().toString(36) + Math.random().toString(36).substring(2, 5)),
      dateSolved: newProblem.dateSolved || new Date().toISOString().slice(0, 10),
      syncMethod: newProblem.syncMethod || 'Manually Tracked',
      roadmaps: newProblem.roadmaps || [],
    };
    setProblems(prev => [problemWithId, ...prev]);
  };

  const addAutoSyncedProblems = (newProblemsList) => {
    setProblems(prev => {
      const existingIds = new Set(prev.map(p => p.id));
      const filtered = newProblemsList.filter(p => !existingIds.has(p.id));
      return [...filtered, ...prev];
    });
  };

  const editProblem = (id, updatedFields) => {
    setProblems(prev => prev.map(p => (p.id === id ? { ...p, ...updatedFields } : p)));
  };

  const deleteProblem = (id) => {
    setProblems(prev => prev.filter(p => p.id !== id));
  };

  const mergeDuplicates = (primaryId, duplicateId) => {
    setProblems(prev => mergeDuplicateProblems(prev, primaryId, duplicateId));
  };

  const importProblems = (importedList) => {
    setProblems(importedList);
  };

  const resetDsaData = () => {
    setProblems([]);
    setRoadmapProgress({});
    setActiveRoadmapIds([]);
    setCustomRoadmaps([]);
    if (userId) {
      setUserData(userId, 'dsa_problems', []);
      setUserData(userId, 'roadmap_progress', {});
      setUserData(userId, 'active_roadmap_ids', []);
      setUserData(userId, 'custom_roadmaps', []);
    }
  };

  return (
    <DsaContext.Provider
      value={{
        problems: uniqueProblems,
        rawProblems: problems,
        roadmapProgress,
        activeRoadmapIds,
        customRoadmaps,
        toggleRoadmapActive,
        addCustomRoadmap,
        deleteCustomRoadmap,
        updateRoadmapProblemProgress,
        bulkUpdateCategoryProgress,
        importRoadmapProgress,
        addProblem,
        addAutoSyncedProblems,
        editProblem,
        deleteProblem,
        mergeDuplicates,
        importProblems,
        resetDsaData,
        currentStreak: streaks.currentStreak,
        longestStreak: streaks.longestStreak,
        totalXp,
        levelInfo,
        badges,
        neetcodeStats,
        getDevoraqScore,
        getDevPulseScore,
      }}
    >
      {children}
    </DsaContext.Provider>
  );
}

export function useDsa() {
  const context = useContext(DsaContext);
  if (!context) {
    throw new Error('useDsa must be used within a DsaProvider');
  }
  return context;
}
