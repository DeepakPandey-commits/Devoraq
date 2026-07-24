import { BasePlatformAdapter } from './baseAdapter.js';

export class NeetCodeAdapter extends BasePlatformAdapter {
  constructor() {
    super('neetcode', 'NeetCode', 'Cpu');
  }

  get capabilities() {
    return {
      supportsProfileSync: false,
      supportsProblemSync: false,
      supportsStatsSync: false,
      supportsAutoSync: false,
      supportsImport: true,
      supportsRoadmapMatch: true,
      syncLabel: 'Reconciliation & Import',
    };
  }

  async getProfile(username) {
    if (!username) return null;
    return { username, status: 'Connected' };
  }
}
