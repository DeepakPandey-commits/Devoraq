import { BasePlatformAdapter } from './baseAdapter.js';

export class AtCoderAdapter extends BasePlatformAdapter {
  constructor() {
    super('atcoder', 'AtCoder', 'Trophy');
  }

  get capabilities() {
    return {
      supportsProfileSync: true,
      supportsProblemSync: true,
      supportsStatsSync: true,
      supportsAutoSync: true,
      supportsImport: true,
      supportsRoadmapMatch: false,
      syncLabel: 'Full Auto Sync API',
    };
  }
}
