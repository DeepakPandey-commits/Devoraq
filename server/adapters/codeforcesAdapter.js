/**
 * Server-Side Codeforces Adapter
 * Calls official Codeforces REST API (user.info and user.status)
 */

export async function getCodeforcesData(handle) {
  if (!handle) throw new Error('Codeforces handle is required');
  const cleanHandle = handle.replace(/^@+/, '').trim();

  // 1. Fetch User Info
  const userRes = await fetch(`https://codeforces.com/api/user.info?handles=${cleanHandle}`);
  if (!userRes.ok) throw new Error(`Codeforces API HTTP ${userRes.status}`);
  const userData = await userRes.json();

  if (userData.status !== 'OK' || !userData.result || !userData.result[0]) {
    throw new Error(`Codeforces handle "@${cleanHandle}" not found.`);
  }

  const user = userData.result[0];

  // 2. Fetch User Solved Submissions
  const statusRes = await fetch(`https://codeforces.com/api/user.status?handle=${cleanHandle}&from=1&count=200`);
  let solvedProblems = [];
  let solvedCount = 0;

  if (statusRes.ok) {
    const statusData = await statusRes.json();
    if (statusData.status === 'OK' && statusData.result) {
      const solvedMap = new Map();
      statusData.result.forEach(submission => {
        if (submission.verdict === 'OK' && submission.problem) {
          const p = submission.problem;
          const problemKey = `${p.contestId}_${p.index}`;
          if (!solvedMap.has(problemKey)) {
            let difficulty = 'Medium';
            if (p.rating) {
              difficulty = p.rating < 1200 ? 'Easy' : p.rating < 1800 ? 'Medium' : 'Hard';
            }

            solvedMap.set(problemKey, {
              id: `cf_${problemKey}`,
              name: `${p.name} (${p.contestId}${p.index})`,
              platform: 'Codeforces',
              difficulty,
              topic: p.tags && p.tags.length > 0 ? p.tags[0] : 'Competitive',
              url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
              dateSolved: new Date(submission.creationTimeSeconds * 1000).toISOString().slice(0, 10),
              syncMethod: 'Automatically Synced',
            });
          }
        }
      });
      solvedProblems = Array.from(solvedMap.values());
      solvedCount = solvedMap.size;
    }
  }

  return {
    platform: 'codeforces',
    username: user.handle,
    verified: true,
    reportedSolved: solvedCount,
    rating: user.rating || 0,
    rank: user.rank || 'Unrated',
    solvedProblems,
    lastSyncedAt: new Date().toISOString(),
    syncStatus: 'SUCCESS',
    source: 'Codeforces Official API',
    sourceType: 'API Verified',
  };
}
