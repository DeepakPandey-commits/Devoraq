/**
 * Server-Side HackerRank Adapter
 * Fetches profile summary from HackerRank REST endpoint
 */

export async function getHackerRankData(username) {
  if (!username) throw new Error('HackerRank username is required');
  const cleanUser = username.trim();

  const url = `https://www.hackerrank.com/rest/hackers/${cleanUser}/profile`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      'Accept': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error(`HackerRank user "@${cleanUser}" not found or API restricted.`);
  }

  const data = await response.json();
  if (!data.model) {
    throw new Error(`HackerRank profile "@${cleanUser}" not found.`);
  }

  const model = data.model;
  return {
    platform: 'hackerrank',
    username: model.username || cleanUser,
    verified: true,
    reportedSolved: model.solved_challenges_count || model.level || 0,
    ranking: model.rank || 'Connected',
    lastSyncedAt: new Date().toISOString(),
    syncStatus: 'SUCCESS',
    source: 'HackerRank Profile REST Endpoint',
    sourceType: 'API Verified',
  };
}
