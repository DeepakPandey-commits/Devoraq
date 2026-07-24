import { BasePlatformAdapter } from './baseAdapter.js';

export class HackerRankAdapter extends BasePlatformAdapter {
  constructor() {
    super('hackerrank', 'HackerRank', 'Award');
  }

  get capabilities() {
    return {
      supportsProfileSync: true,
      supportsProblemSync: false,
      supportsStatsSync: true,
      supportsAutoSync: false,
      supportsImport: true,
      supportsRoadmapMatch: false,
      syncLabel: 'Profile Stats API',
    };
  }
}
