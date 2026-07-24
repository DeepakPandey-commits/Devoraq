import { getDerivedDsaStats } from '../src/services/dsaStatsService.js';
import { calculateDevPulseScore } from '../src/utils/scoreCalculator.js';

function test() {
  console.log('--- TEST: CENTRALIZED DSA ANALYTICS SERVICE ---');

  // Simulated connected platforms state
  // DeepakPandeyy LeetCode (29 solved: 12 Easy, 14 Medium, 3 Hard)
  // deepakpandeyy94 NeetCode Manual Snapshot (129 solved: 93 Easy, 31 Medium, 5 Hard)
  const mockPlatforms = {
    leetcode: {
      username: 'DeepakPandeyy',
      status: 'Connected',
      solvedCount: 29,
      easySolved: 12,
      mediumSolved: 14,
      hardSolved: 3,
      ranking: 'Top 3.6M'
    },
    neetcode: {
      username: 'deepakpandeyy94',
      status: 'Connected',
      solvedCount: 129,
      easySolved: 93,
      mediumSolved: 31,
      hardSolved: 5,
      ranking: 'Top 5%'
    }
  };

  const mockProblems = [
    { id: 'lc_two-sum', name: 'Two Sum', platform: 'LeetCode', difficulty: 'Easy' },
    { id: 'lc_add-two-numbers', name: 'Add Two Numbers', platform: 'LeetCode', difficulty: 'Medium' },
    { id: 'lc_median-of-two-sorted-arrays', name: 'Median of Two Sorted Arrays', platform: 'LeetCode', difficulty: 'Hard' },
    { id: 'nc_contains-duplicate', name: 'Contains Duplicate', platform: 'NeetCode', difficulty: 'Easy' },
    { id: 'nc_valid-anagram', name: 'Valid Anagram', platform: 'NeetCode', difficulty: 'Easy' }
  ];

  const stats = getDerivedDsaStats({
    problems: mockProblems,
    platforms: mockPlatforms,
    streaks: { currentStreak: 10, longestStreak: 20 }
  });

  console.log('Cumulative Reported Solved Total:', stats.reportedSolvedTotal);
  console.log('Cumulative Easy Solved:', stats.easySolved);
  console.log('Cumulative Medium Solved:', stats.mediumSolved);
  console.log('Cumulative Hard Solved:', stats.hardSolved);
  console.log('Unclassified Solves:', stats.unclassifiedCount);
  console.log('DSA Score:', stats.dsaScore);
  console.log('Indexed Unique Problems count:', stats.indexedUniqueProblems);

  // Assert reported solved total = 29 + 129 = 158
  const okTotal = stats.reportedSolvedTotal === 158;
  // Easy = 12 + 93 = 105, Medium = 14 + 31 = 45, Hard = 3 + 5 = 8
  const okEasy = stats.easySolved === 105;
  const okMedium = stats.mediumSolved === 45;
  const okHard = stats.hardSolved === 8;
  // DSA Score = (105 * 1) + (45 * 2) + (8 * 4) = 105 + 90 + 32 = 227
  const okScore = stats.dsaScore === 227;
  // Indexed count = 5
  const okIndexed = stats.indexedUniqueProblems === 5;

  if (okTotal && okEasy && okMedium && okHard && okScore && okIndexed) {
    console.log('✅ CENTRALIZED DSA ANALYTICS TEST: PASS');
  } else {
    console.log('❌ CENTRALIZED DSA ANALYTICS TEST: FAIL');
  }

  // Verify DevPulse Score Calculation
  console.log('\nChecking DevPulse Score Calculation...');
  const devPulseScore = calculateDevPulseScore({
    isDemo: false,
    profile: { public_repos: 10, followers: 5 },
    repos: [
      { name: 'repo1', stargazers_count: 5 },
      { name: 'repo2', stargazers_count: 0 }
    ]
  }, {
    problems: mockProblems,
    currentStreak: 10
  });

  console.log('Calculated DevPulse Score:', devPulseScore);
  if (devPulseScore > 0 && devPulseScore <= 100) {
    console.log('✅ DEVPULSE SCORE CALCULATION: PASS');
  } else {
    console.log('❌ DEVPULSE SCORE CALCULATION: FAIL');
  }

  console.log('\n--- TESTING DSA SELECTOR EDGE CASES ---');
  
  // Case A: undefined inputs
  try {
    const res = getDerivedDsaStats({});
    console.log('Case A (empty object): PASS (Total Solved: ' + res.reportedSolvedTotal + ')');
  } catch (err) {
    console.log('Case A (empty object): FAIL - ' + err.message);
  }

  // Case B: null values
  try {
    const res = getDerivedDsaStats({ problems: null, platforms: null, streaks: null });
    console.log('Case B (null inputs): PASS (Total Solved: ' + res.reportedSolvedTotal + ')');
  } catch (err) {
    console.log('Case B (null inputs): FAIL - ' + err.message);
  }

  // Case C: arrays as objects
  try {
    const res = getDerivedDsaStats({ problems: [], platforms: [], streaks: [] });
    console.log('Case C (empty arrays): PASS (Total Solved: ' + res.reportedSolvedTotal + ')');
  } catch (err) {
    console.log('Case C (empty arrays): FAIL - ' + err.message);
  }

  // Case D: string integers and missing difficulty fields
  const mockPlatformsD = {
    leetcode: {
      username: 'test',
      status: 'Connected',
      solvedCount: '10'
    }
  };
  try {
    const res = getDerivedDsaStats({ platforms: mockPlatformsD });
    console.log('Case D (string solved count): PASS (Total Solved: ' + res.reportedSolvedTotal + ', Easy: ' + res.easySolved + ')');
  } catch (err) {
    console.log('Case D (string solved count): FAIL - ' + err.message);
  }

  // Case E: string fields that contain digits
  const mockPlatformsE = {
    leetcode: {
      username: 'test',
      status: 'Connected',
      solvedCount: '10',
      easySolved: '4',
      mediumSolved: '5',
      hardSolved: '1'
    }
  };
  try {
    const res = getDerivedDsaStats({ platforms: mockPlatformsE });
    console.log('Case E (string breakdown digits): PASS (Total Solved: ' + res.reportedSolvedTotal + ', Easy: ' + res.easySolved + ', DSA Score: ' + res.dsaScore + ')');
  } catch (err) {
    console.log('Case E (string breakdown digits): FAIL - ' + err.message);
  }
}

test();
