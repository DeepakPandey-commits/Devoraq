import { normalizeTitle, NEETCODE_150_PROBLEMS } from '../services/neetcodeRoadmap.js';

/**
 * Deduplication & Normalization Engine for Multi-Platform DSA Problems
 */

export function getCanonicalProblemId(problem) {
  const norm = normalizeTitle(problem.name || problem.title);
  
  // Check if matches NeetCode / LeetCode roadmap item
  const matchedRoadmap = NEETCODE_150_PROBLEMS.find(
    item => normalizeTitle(item.title) === norm
  );

  if (matchedRoadmap) {
    return `leetcode_${matchedRoadmap.leetcodeId}_${norm}`;
  }

  return `problem_${norm}`;
}

export function deduplicateProblems(problemList = []) {
  const mergedMap = new Map();
  const possibleDuplicates = [];

  problemList.forEach(raw => {
    const canonicalId = getCanonicalProblemId(raw);
    const normTitle = normalizeTitle(raw.name || raw.title);

    // Determine roadmaps
    const roadmaps = [...(raw.roadmaps || [])];
    const matchedRoadmap = NEETCODE_150_PROBLEMS.find(
      item => normalizeTitle(item.title) === normTitle
    );

    if (matchedRoadmap) {
      if (!roadmaps.includes('NeetCode 150')) roadmaps.push('NeetCode 150');
      if (matchedRoadmap.inBlind75 && !roadmaps.includes('Blind 75')) roadmaps.push('Blind 75');
    }

    if (mergedMap.has(canonicalId)) {
      // Existing problem found -> Merge without double-counting!
      const existing = mergedMap.get(canonicalId);
      
      const updatedRoadmaps = Array.from(new Set([...existing.roadmaps, ...roadmaps]));
      const updatedPlatforms = Array.from(new Set([...(existing.allPlatforms || [existing.platform]), raw.platform]));

      mergedMap.set(canonicalId, {
        ...existing,
        roadmaps: updatedRoadmaps,
        allPlatforms: updatedPlatforms,
        // Preserve primary platform as canonical
        syncMethod: existing.syncMethod === 'Automatically Synced' ? existing.syncMethod : (raw.syncMethod || existing.syncMethod),
        url: existing.url || raw.url,
      });
    } else {
      mergedMap.set(canonicalId, {
        ...raw,
        id: raw.id || canonicalId,
        canonicalId,
        normalizedTitle: normTitle,
        roadmaps,
        allPlatforms: [raw.platform],
        syncMethod: raw.syncMethod || 'Manually Tracked',
      });
    }
  });

  return Array.from(mergedMap.values());
}

export function mergeDuplicateProblems(problemList = [], primaryId, duplicateId) {
  const primary = problemList.find(p => p.id === primaryId);
  const duplicate = problemList.find(p => p.id === duplicateId);

  if (!primary || !duplicate) return problemList;

  const merged = {
    ...primary,
    roadmaps: Array.from(new Set([...(primary.roadmaps || []), ...(duplicate.roadmaps || [])])),
    allPlatforms: Array.from(new Set([...(primary.allPlatforms || [primary.platform]), ...(duplicate.allPlatforms || [duplicate.platform])])),
  };

  return problemList.filter(p => p.id !== duplicateId).map(p => p.id === primaryId ? merged : p);
}
