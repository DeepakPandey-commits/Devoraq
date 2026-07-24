import { BasePlatformAdapter } from './baseAdapter.js';

export class CodeChefAdapter extends BasePlatformAdapter {
  constructor() {
    super('codechef', 'CodeChef', 'Zap');
  }

  get capabilities() {
    return {
      supportsProfileSync: false,
      supportsProblemSync: false,
      supportsStatsSync: false,
      supportsAutoSync: false,
      supportsImport: true,
      supportsRoadmapMatch: false,
      syncLabel: 'Profile Snapshot & Manual',
    };
  }
}
