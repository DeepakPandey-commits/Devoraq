import { BasePlatformAdapter } from './baseAdapter.js';

export class GFGAdapter extends BasePlatformAdapter {
  constructor() {
    super('gfg', 'GeeksforGeeks', 'Globe');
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
