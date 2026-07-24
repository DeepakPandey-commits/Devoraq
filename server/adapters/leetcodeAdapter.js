/**
 * Server-Side LeetCode Adapter
 * Queries LeetCode public GraphQL endpoint for real profile statistics and recent submissions.
 */

export async function getLeetCodeProfile(username) {
  if (!username) throw new Error('LeetCode username is required');
  const cleanUser = username.replace(/^@+/, '').trim();

  const query = `
    query userPublicProfile($username: String!) {
      matchedUser(username: $username) {
        username
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        profile {
          ranking
          userAvatar
          realName
        }
      }
      recentSubmissionList(username: $username, limit: 15) {
        title
        titleSlug
        timestamp
        statusDisplay
        lang
      }
    }
  `;

  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Referer': 'https://leetcode.com',
      'Origin': 'https://leetcode.com',
      'Accept': 'application/json',
    },
    body: JSON.stringify({ query, variables: { username: cleanUser } }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL API error (HTTP ${response.status})`);
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(`LeetCode user "@${cleanUser}" not found or profile is private.`);
  }

  const user = data.data?.matchedUser;
  if (!user) {
    throw new Error(`LeetCode profile "@${cleanUser}" does not exist.`);
  }

  const acStats = user.submitStats?.acSubmissionNum || [];
  const allObj = acStats.find(s => s.difficulty === 'All') || { count: 0 };
  const easyObj = acStats.find(s => s.difficulty === 'Easy') || { count: 0 };
  const mediumObj = acStats.find(s => s.difficulty === 'Medium') || { count: 0 };
  const hardObj = acStats.find(s => s.difficulty === 'Hard') || { count: 0 };

  const recentList = data.data?.recentSubmissionList || [];
  const solvedRecentProblems = recentList
    .filter(s => s.statusDisplay === 'Accepted')
    .map(s => ({
      id: `lc_${s.titleSlug}`,
      name: s.title,
      platform: 'LeetCode',
      difficulty: 'Medium', // Default unless matched
      topic: 'DSA',
      url: `https://leetcode.com/problems/${s.titleSlug}/`,
      dateSolved: new Date(parseInt(s.timestamp, 10) * 1000).toISOString().slice(0, 10),
      syncMethod: 'Automatically Synced (Recent)',
    }));

  return {
    platform: 'leetcode',
    username: user.username,
    verified: true,
    reportedSolved: allObj.count,
    easySolved: easyObj.count,
    mediumSolved: mediumObj.count,
    hardSolved: hardObj.count,
    ranking: user.profile?.ranking ? `Top ${user.profile.ranking}` : 'Connected',
    recentProblems: solvedRecentProblems,
    lastSyncedAt: new Date().toISOString(),
    syncStatus: 'SUCCESS',
    source: 'LeetCode GraphQL API',
    sourceType: 'API Verified',
  };
}
