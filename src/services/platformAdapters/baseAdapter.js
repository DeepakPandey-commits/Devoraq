/**
 * Base Platform Adapter Interface & Capability Model
 * Defines contracts for all coding platform integrations.
 */

export class BasePlatformAdapter {
  constructor(id, name, iconName) {
    this.id = id;
    this.name = name;
    this.iconName = iconName;
  }

  // Capability Flags - Overridden by platform adapters
  get capabilities() {
    return {
      supportsProfileSync: false,
      supportsProblemSync: false,
      supportsStatsSync: false,
      supportsAutoSync: false,
      supportsImport: false,
      supportsRoadmapMatch: false,
      syncLabel: 'Manual Tracking',
    };
  }

  async getProfile(username) {
    return { username, solvedCount: 0 };
  }

  async getSolvedProblems(username) {
    return [];
  }

  normalizeProblem(rawProblem) {
    return {
      id: rawProblem.id || `${this.id}_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      name: rawProblem.name || rawProblem.title || 'Untitled Problem',
      platform: this.name,
      sourcePlatform: this.name,
      canonicalPlatform: rawProblem.canonicalPlatform || this.name,
      difficulty: rawProblem.difficulty || 'Medium',
      topic: rawProblem.topic || 'General',
      url: rawProblem.url || '',
      dateSolved: rawProblem.dateSolved || new Date().toISOString().slice(0, 10),
      syncMethod: rawProblem.syncMethod || 'Manually Tracked',
      roadmaps: rawProblem.roadmaps || [],
    };
  }
}
