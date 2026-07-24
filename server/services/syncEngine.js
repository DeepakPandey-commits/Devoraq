import { getCodeforcesData } from '../adapters/codeforcesAdapter.js';
import { getLeetCodeProfile } from '../adapters/leetcodeAdapter.js';
import { getAtCoderData } from '../adapters/atcoderAdapter.js';
import { getHackerRankData } from '../adapters/hackerrankAdapter.js';

/**
 * Multi-platform Server-Side Sync Engine
 * Executes real API connections for connected platforms and normalizes stats
 */
export async function runSyncForUser(user, connectedPlatforms, existingProblems = []) {
  const syncJobs = [];
  const newlyFetchedProblems = [];
  const updatedPlatforms = {};
  let totalItemsFound = 0;
  let totalItemsAdded = 0;

  for (const [platformId, config] of Object.entries(connectedPlatforms || {})) {
    const cleanUsername = (config?.username || '').replace(/^@+/, '').trim();
    if (!config || !cleanUsername || config.status === 'Not Connected') continue;

    const startedAt = new Date().toISOString();
    let status = 'SUCCESS';
    let itemsFound = 0;
    let itemsAdded = 0;
    let errorMsg = null;
    let platformResult = null;

    try {
      if (platformId === 'codeforces') {
        platformResult = await getCodeforcesData(cleanUsername);
        itemsFound = platformResult.reportedSolved;
        if (platformResult.solvedProblems && platformResult.solvedProblems.length > 0) {
          const existingIds = new Set(existingProblems.map(p => p.id));
          const newProbs = platformResult.solvedProblems.filter(p => !existingIds.has(p.id));
          itemsAdded = newProbs.length;
          newlyFetchedProblems.push(...newProbs);
        }
      } else if (platformId === 'leetcode') {
        platformResult = await getLeetCodeProfile(cleanUsername);
        itemsFound = platformResult.reportedSolved;
        if (platformResult.recentProblems && platformResult.recentProblems.length > 0) {
          const existingIds = new Set(existingProblems.map(p => p.id));
          const newProbs = platformResult.recentProblems.filter(p => !existingIds.has(p.id));
          itemsAdded = newProbs.length;
          newlyFetchedProblems.push(...newProbs);
        }
      } else if (platformId === 'atcoder') {
        platformResult = await getAtCoderData(cleanUsername);
        itemsFound = platformResult.reportedSolved;
        if (platformResult.solvedProblems && platformResult.solvedProblems.length > 0) {
          const existingIds = new Set(existingProblems.map(p => p.id));
          const newProbs = platformResult.solvedProblems.filter(p => !existingIds.has(p.id));
          itemsAdded = newProbs.length;
          newlyFetchedProblems.push(...newProbs);
        }
      } else if (platformId === 'hackerrank') {
        platformResult = await getHackerRankData(cleanUsername);
        itemsFound = platformResult.reportedSolved;
      } else {
        // Manual / Snapshot platforms (NeetCode, CodeChef, GFG)
        itemsFound = config.solvedCount || 0;
        platformResult = {
          platform: platformId,
          username: cleanUsername,
          verified: true,
          reportedSolved: config.solvedCount || 0,
          currentStreak: config.currentStreak || 0,
          bestStreak: config.bestStreak || 0,
          ranking: config.ranking || 'Connected',
          lastSyncedAt: new Date().toISOString(),
          syncStatus: 'MANUAL REQUIRED',
          source: `${platformId.toUpperCase()} Snapshot`,
          sourceType: 'Manually Provided',
        };
      }

      updatedPlatforms[platformId] = {
        ...config,
        username: cleanUsername,
        status: 'Connected',
        solvedCount: platformResult.reportedSolved ?? config.solvedCount ?? 0,
        easySolved: platformResult.easySolved ?? config.easySolved ?? 0,
        mediumSolved: platformResult.mediumSolved ?? config.mediumSolved ?? 0,
        hardSolved: platformResult.hardSolved ?? config.hardSolved ?? 0,
        ranking: platformResult.ranking || platformResult.rank || config.ranking || 'Connected',
        lastSyncedAt: new Date().toISOString(),
        provenance: {
          source: platformResult.source || `${platformId.toUpperCase()} API`,
          sourceType: platformResult.sourceType || 'API Verified',
          lastUpdated: new Date().toISOString(),
        }
      };

    } catch (err) {
      status = 'FAILED';
      errorMsg = err.message;

      // Retain existing verified statistics on sync failure
      updatedPlatforms[platformId] = {
        ...config,
        username: cleanUsername,
        status: 'Connected',
        lastSyncedAt: config.lastSyncedAt || new Date().toISOString(),
        provenance: {
          source: `${platformId.toUpperCase()} Profile`,
          sourceType: `Sync warning: ${err.message}`,
          lastUpdated: new Date().toISOString(),
        }
      };
    }

    const completedAt = new Date().toISOString();
    totalItemsFound += itemsFound;
    totalItemsAdded += itemsAdded;

    syncJobs.push({
      id: `job_${platformId}_${Date.now()}`,
      userId: user.id,
      platform: platformId,
      startedAt,
      completedAt,
      status,
      itemsFound,
      itemsAdded,
      error: errorMsg,
    });
  }

  return {
    syncJobs,
    updatedPlatforms,
    newlyFetchedProblems,
    totalItemsFound,
    totalItemsAdded,
    lastSyncedAt: new Date().toISOString(),
  };
}
