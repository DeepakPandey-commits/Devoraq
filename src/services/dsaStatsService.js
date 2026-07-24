/**
 * Centralized DSA Statistics & Provenance Service
 * Provides single source of truth for DSA analytics across Overview, Tracker, Platforms, DevCard, and Settings.
 */

export function getDerivedDsaStats({ problems = [], platforms = {}, streaks = { currentStreak: 0, longestStreak: 0 } }) {
  const safeProblems = Array.isArray(problems) ? problems : [];
  const safePlatforms = (platforms && typeof platforms === 'object' && !Array.isArray(platforms)) ? platforms : {};
  const safeStreaks = (streaks && typeof streaks === 'object' && !Array.isArray(streaks)) ? streaks : { currentStreak: 0, longestStreak: 0 };

  // 1. Indexed Unique Problems (Deduplicated problem-level records in DevPulse)
  const indexedUniqueCount = safeProblems.length;

  // 2. Connected Platforms Breakdown (with strict sanitization to prevent NaN and string concatenation)
  const connectedPlatforms = Object.entries(safePlatforms)
    .filter(([_, val]) => val && (val.status === 'Connected' || !!val.username))
    .map(([key, val]) => {
      const solved = parseInt(val.solvedCount, 10) || 0;
      const easy = parseInt(val.easySolved, 10) || 0;
      const medium = parseInt(val.mediumSolved, 10) || 0;
      const hard = parseInt(val.hardSolved, 10) || 0;
      const currentStr = parseInt(val.currentStreak, 10) || 0;
      const bestStr = parseInt(val.bestStreak, 10) || 0;

      return {
        platformId: key,
        username: val.username || '',
        solvedCount: Math.max(0, solved),
        easySolved: Math.max(0, easy),
        mediumSolved: Math.max(0, medium),
        hardSolved: Math.max(0, hard),
        currentStreak: Math.max(0, currentStr),
        bestStreak: Math.max(0, bestStr),
        ranking: val.ranking || 'Connected',
        provenance: val.provenance || { source: `${key.toUpperCase()} Snapshot`, sourceType: 'Manually Provided' },
      };
    });

  // 3. Compute cumulative totals from connected platform profiles
  let totalReported = 0;
  let easySolved = 0;
  let mediumSolved = 0;
  let hardSolved = 0;

  connectedPlatforms.forEach(p => {
    totalReported += p.solvedCount;
    easySolved += p.easySolved;
    mediumSolved += p.mediumSolved;
    hardSolved += p.hardSolved;
  });

  const classifiedCount = easySolved + mediumSolved + hardSolved;
  const unclassifiedCount = Math.max(0, totalReported - classifiedCount);

  // 4. Calculate difficulty-weighted DSA Score
  // Easy = 1 point, Medium = 2 points, Hard = 4 points
  const dsaScore = (easySolved * 1) + (mediumSolved * 2) + (hardSolved * 4);

  // Derive streaks safely
  const activeCurrentStreak = connectedPlatforms.reduce((max, p) => Math.max(max, p.currentStreak || 0), safeStreaks.currentStreak || 0);
  const activeBestStreak = connectedPlatforms.reduce((max, p) => Math.max(max, p.bestStreak || 0), safeStreaks.longestStreak || 0);

  return {
    reportedSolvedTotal: totalReported,
    easySolved,
    mediumSolved,
    hardSolved,
    unclassifiedCount,
    dsaScore,
    indexedUniqueProblems: indexedUniqueCount,
    connectedPlatformsCount: connectedPlatforms.length,
    connectedPlatforms,
    currentStreak: activeCurrentStreak,
    longestStreak: activeBestStreak,
  };
}
