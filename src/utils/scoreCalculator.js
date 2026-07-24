/**
 * DevPulse Score Heuristic (0 - 100)
 * Evaluates:
 * - Public Repositories (Up to 20 pts)
 * - Repository Stars (Up to 20 pts)
 * - Followers & Activity (Up to 15 pts)
 * - Unique Deduplicated DSA Solved Problems (Up to 25 pts)
 * - Multi-Platform Diversity & Streaks (Up to 20 pts)
 *
 * NOTE: DevPulse Score is a motivational metric calculated from connected activity. It does not double count duplicate problems solved across multiple roadmaps.
 */
export function calculateDevPulseScore(githubData, dsaData) {
  let score = 0;

  if (githubData && !githubData.isDemo) {
    const publicRepos = githubData.profile?.public_repos || 0;
    const repoScore = Math.min(20, publicRepos * 1.2);

    const totalStars = githubData.repos?.reduce((acc, r) => acc + (r.stargazers_count || 0), 0) || 0;
    const starScore = Math.min(20, totalStars * 2.0);

    const followers = githubData.profile?.followers || 0;
    const followerScore = Math.min(15, followers * 0.8);

    score += repoScore + starScore + followerScore;
  } else {
    score += 40;
  }

  if (dsaData) {
    const problems = dsaData.problems || [];
    const easyCount = problems.filter(p => p.difficulty === 'Easy').length;
    const medCount = problems.filter(p => p.difficulty === 'Medium').length;
    const hardCount = problems.filter(p => p.difficulty === 'Hard').length;

    const dsaPoints = (easyCount * 0.25) + (medCount * 0.6) + (hardCount * 1.2);
    const streakBonus = Math.min(8, (dsaData.currentStreak || 0) * 0.6);

    // Platform diversity bonus
    const uniquePlatforms = new Set(problems.map(p => p.platform)).size;
    const platformDiversityBonus = Math.min(12, uniquePlatforms * 3);

    score += Math.min(45, dsaPoints + streakBonus + platformDiversityBonus);
  }

  return Math.min(100, Math.round(score));
}
