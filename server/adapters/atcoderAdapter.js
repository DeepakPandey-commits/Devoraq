/**
 * Server-Side AtCoder Adapter
 * Uses AtCoder Problems Public API
 */

export async function getAtCoderData(username) {
  if (!username) throw new Error('AtCoder username is required');
  const cleanUser = username.trim();

  const url = `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${cleanUser}&from_second=0`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Devoraq/1.0 (Developer Workspace)' }
  });

  if (!response.ok) {
    throw new Error(`AtCoder API HTTP ${response.status}`);
  }

  const submissions = await response.json();
  if (!Array.isArray(submissions)) {
    throw new Error(`Invalid response for AtCoder user "@${cleanUser}"`);
  }

  const solvedMap = new Map();
  submissions.forEach(sub => {
    if (sub.result === 'AC' && sub.problem_id) {
      if (!solvedMap.has(sub.problem_id)) {
        solvedMap.set(sub.problem_id, {
          id: `atc_${sub.problem_id}`,
          name: `AtCoder ${sub.problem_id.toUpperCase()}`,
          platform: 'AtCoder',
          difficulty: 'Medium',
          topic: 'Competitive Programming',
          url: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${sub.problem_id}`,
          dateSolved: new Date(sub.epoch_second * 1000).toISOString().slice(0, 10),
          syncMethod: 'Automatically Synced',
        });
      }
    }
  });

  const solvedProblems = Array.from(solvedMap.values());

  return {
    platform: 'atcoder',
    username: cleanUser,
    verified: true,
    reportedSolved: solvedProblems.length,
    solvedProblems,
    lastSyncedAt: new Date().toISOString(),
    syncStatus: 'SUCCESS',
    source: 'AtCoder Problems API',
    sourceType: 'API Verified',
  };
}
