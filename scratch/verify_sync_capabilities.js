import { runSyncForUser } from '../server/services/syncEngine.js';
import { getDerivedDsaStats } from '../src/services/dsaStatsService.js';
import { getPlatformAdapter } from '../src/services/platformAdapters/platformRegistry.js';

async function verify() {
  console.log('--- FINAL CAPABILITY & INTEGRITY VERIFICATION ---');

  // 1. Verify LeetCode adapter still works dynamically (No regression)
  console.log('\nChecking LeetCode Adapter...');
  const leetcodeRes = await runSyncForUser({ id: 'gh_deepak' }, {
    leetcode: { username: 'DeepakPandeyy', status: 'Connected', solvedCount: 0 }
  }, []);

  const lc = leetcodeRes.updatedPlatforms.leetcode;
  console.log('LeetCode Solved:', lc.solvedCount);
  console.log('LeetCode Easy:', lc.easySolved);
  console.log('LeetCode Medium:', lc.mediumSolved);
  console.log('LeetCode Hard:', lc.hardSolved);
  console.log('LeetCode Ranking:', lc.ranking);

  if (lc.solvedCount === 29 && lc.easySolved === 12 && lc.mediumSolved === 14 && lc.hardSolved === 3) {
    console.log('✅ LEETCODE ADAPTER VERIFICATION: PASS');
  } else {
    console.log('❌ LEETCODE ADAPTER VERIFICATION: FAIL (Expected 29 solved, got ' + lc.solvedCount + ')');
  }

  // 2. Verify NeetCode adapter capabilities
  console.log('\nChecking NeetCode Adapter Capabilities...');
  const neetcodeAdapter = getPlatformAdapter('neetcode');
  console.log('NeetCode Sync Label:', neetcodeAdapter.capabilities.syncLabel);
  console.log('Supports Profile Sync:', neetcodeAdapter.capabilities.supportsProfileSync);
  console.log('Supports Auto Sync:', neetcodeAdapter.capabilities.supportsAutoSync);

  if (neetcodeAdapter.capabilities.supportsProfileSync === false &&
      neetcodeAdapter.capabilities.syncLabel === 'Reconciliation & Import') {
    console.log('✅ NEETCODE CAPABILITY CLASSIFICATION: PASS');
  } else {
    console.log('❌ NEETCODE CAPABILITY CLASSIFICATION: FAIL');
  }

  // 3. Verify manual profile snapshot handles all breakdown fields
  console.log('\nChecking Manual Snapshot Breakdown Persistence...');
  let platformsState = {
    neetcode: {
      username: 'deepakpandeyy94',
      status: 'Connected',
      solvedCount: 129,
      easySolved: 93,
      mediumSolved: 31,
      hardSolved: 5,
      ranking: 'Top 5%',
      provenance: {
        source: 'NEETCODE Snapshot',
        sourceType: 'Manually Provided',
        lastUpdated: new Date().toISOString()
      }
    }
  };

  const derivedStats = getDerivedDsaStats({ problems: [], platforms: platformsState });
  const ncStats = derivedStats.connectedPlatforms[0];

  console.log('NeetCode Derived Solved:', ncStats.solvedCount);
  console.log('NeetCode Derived Easy:', ncStats.easySolved);
  console.log('NeetCode Derived Medium:', ncStats.mediumSolved);
  console.log('NeetCode Derived Hard:', ncStats.hardSolved);

  if (ncStats.solvedCount === 129 &&
      ncStats.easySolved === 93 &&
      ncStats.mediumSolved === 31 &&
      ncStats.hardSolved === 5) {
    console.log('✅ NEETCODE SNAPSHOT BREAKDOWN: PASS');
  } else {
    console.log('❌ NEETCODE SNAPSHOT BREAKDOWN: FAIL');
  }
}

verify().catch(console.error);
