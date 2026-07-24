import { BasePlatformAdapter } from './baseAdapter.js';

export class LeetCodeAdapter extends BasePlatformAdapter {
  constructor() {
    super('leetcode', 'LeetCode', 'Code2');
  }

  get capabilities() {
    return {
      supportsProfileSync: true,
      supportsProblemSync: false,
      supportsStatsSync: true,
      supportsAutoSync: false,
      supportsImport: true,
      supportsRoadmapMatch: true,
      syncLabel: 'Profile Stats API',
    };
  }

  async getProfile(username) {
    if (!username) return null;
    return {
      username,
      status: 'Connected',
    };
  }

  async getSolvedProblems(username) {
    return [];
  }
}
