import { BasePlatformAdapter } from './baseAdapter.js';

export class CodeforcesAdapter extends BasePlatformAdapter {
  constructor() {
    super('codeforces', 'Codeforces', 'Code2');
  }

  get capabilities() {
    return {
      supportsProfileSync: true,
      supportsProblemSync: true,
      supportsStatsSync: true,
      supportsAutoSync: true,
      supportsImport: true,
      supportsRoadmapMatch: false,
      syncLabel: 'Automatically Synced',
    };
  }

  async getProfile(handle) {
    if (!handle) return null;
    const res = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
    if (!res.ok) throw new Error(`Codeforces API user info failed for handle "${handle}"`);
    const data = await res.json();
    if (data.status !== 'OK' || !data.result || !data.result[0]) {
      throw new Error(`Codeforces handle "${handle}" not found.`);
    }

    const user = data.result[0];
    return {
      username: user.handle,
      rating: user.rating || 0,
      rank: user.rank || 'Unrated',
      avatarUrl: user.avatar || user.titlePhoto,
    };
  }

  async getSolvedProblems(handle) {
    if (!handle) return [];
    const res = await fetch(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=100`);
    if (!res.ok) throw new Error(`Codeforces API submissions failed for handle "${handle}"`);
    const data = await res.json();
    if (data.status !== 'OK' || !data.result) return [];

    const solvedMap = new Map();
    data.result.forEach(submission => {
      if (submission.verdict === 'OK' && submission.problem) {
        const p = submission.problem;
        const problemKey = `${p.contestId}_${p.index}`;
        if (!solvedMap.has(problemKey)) {
          let difficulty = 'Medium';
          if (p.rating) {
            difficulty = p.rating < 1200 ? 'Easy' : p.rating < 1800 ? 'Medium' : 'Hard';
          }

          solvedMap.set(problemKey, this.normalizeProblem({
            id: `cf_${problemKey}`,
            name: `${p.name} (${p.contestId}${p.index})`,
            platform: 'Codeforces',
            difficulty,
            topic: p.tags && p.tags.length > 0 ? p.tags[0] : 'Competitive',
            url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
            dateSolved: new Date(submission.creationTimeSeconds * 1000).toISOString().slice(0, 10),
            syncMethod: 'Automatically Synced',
          }));
        }
      }
    });

    return Array.from(solvedMap.values());
  }
}
