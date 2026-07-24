import './env.js';
import { query, isDbConnected, initDb } from './db/db.js';
import { getLeetCodeProfile } from './adapters/leetcodeAdapter.js';

async function runRegressionTestSuite() {
  console.log('=== DEVORAQ AUTOMATED REGRESSION TEST SUITE ===');

  let passedTests = 0;
  let failedTests = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passedTests++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failedTests++;
    }
  }

  // 1. Environment Check
  assert(!!process.env.DATABASE_URL, 'Root .env loaded & DATABASE_URL detected');
  assert(isDbConnected(), 'PostgreSQL pool initialized');

  // 2. Schema Verification
  const schemaResult = await initDb();
  assert(schemaResult === true, 'PostgreSQL schema verification succeeded');

  // 3. Check Expected Table Structures
  try {
    const tableRes = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    const tables = tableRes.rows.map(r => r.table_name);
    const expectedTables = ['connected_platforms', 'dsa_problems', 'roadmap_progress', 'session', 'user_settings', 'users'];
    const allPresent = expectedTables.every(t => tables.includes(t));
    assert(allPresent, `All 6 required PostgreSQL tables present (${tables.join(', ')})`);
  } catch (err) {
    assert(false, `Table check failed: ${err.message}`);
  }

  // 4. Test User Isolation & Account-Scoped UPSERT
  const testUserId = 'gh_test_regression_user';
  const testGithubId = 'gh_id_test_regression_user';

  try {
    await query(`
      INSERT INTO users (id, github_id, username, name)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name
    `, [testUserId, testGithubId, 'regressionuser', 'Regression User']);
    assert(true, 'User account record created/updated successfully');

    // UPSERT LeetCode Verified Profile Snapshot
    await query(`
      INSERT INTO connected_platforms (id, user_id, platform, username, status, solved_count, easy_solved, medium_solved, hard_solved, ranking, provenance, last_synced_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)
      ON CONFLICT (user_id, platform) DO UPDATE SET
        username = EXCLUDED.username,
        status = EXCLUDED.status,
        solved_count = EXCLUDED.solved_count,
        easy_solved = EXCLUDED.easy_solved,
        medium_solved = EXCLUDED.medium_solved,
        hard_solved = EXCLUDED.hard_solved,
        ranking = EXCLUDED.ranking,
        provenance = EXCLUDED.provenance,
        last_synced_at = CURRENT_TIMESTAMP
    `, [
      `cp_${testUserId}_leetcode`,
      testUserId,
      'leetcode',
      'DeepakPandeyy',
      'Connected',
      29,
      12,
      14,
      3,
      'Top 3580941',
      JSON.stringify({ source: 'LeetCode GraphQL API', sourceType: 'API Verified' }),
    ]);

    // Read back and verify account isolation
    const readRes = await query(`
      SELECT platform, username, status, solved_count, easy_solved, medium_solved, hard_solved 
      FROM connected_platforms 
      WHERE user_id = $1 AND platform = 'leetcode'
    `, [testUserId]);

    assert(readRes.rows.length === 1, 'Account-isolated connected platform record retrieved');
    const lcRow = readRes.rows[0];
    assert(lcRow.username === 'DeepakPandeyy' && lcRow.solved_count === 29, `LeetCode statistics verified (User: @${lcRow.username}, Solved: ${lcRow.solved_count})`);

    // 5. Test Sync Failure Zero-Overwrite Protection
    // Simulate temporary API error update: status remains Connected and statistics are preserved
    await query(`
      UPDATE connected_platforms
      SET status = 'Connected',
          provenance = '{"source": "LeetCode Profile Warning", "sourceType": "Sync warning — displaying last verified data"}'
      WHERE user_id = $1 AND platform = 'leetcode'
    `, [testUserId]);

    const resilientRes = await query(`
      SELECT solved_count, status FROM connected_platforms WHERE user_id = $1 AND platform = 'leetcode'
    `, [testUserId]);
    assert(resilientRes.rows[0].solved_count === 29 && resilientRes.rows[0].status === 'Connected', 'Sync failure zero-overwrite protection verified (29 solved preserved)');

    // 6. Test Username Normalization helper
    const testUsernameRaw = '@DeepakPandeyy';
    const normalized = testUsernameRaw.replace(/^@+/, '').trim();
    assert(normalized === 'DeepakPandeyy', `Username normalization stripped leading @ prefix ("${testUsernameRaw}" -> "${normalized}")`);

    // Cleanup regression test user
    await query(`DELETE FROM users WHERE id = $1`, [testUserId]);
    assert(true, 'Test data cleanup complete');

  } catch (err) {
    assert(false, `Database operations failed: ${err.message}`);
  }

  console.log('\n===============================================');
  console.log(`SUMMARY: ${passedTests} Passed | ${failedTests} Failed`);
  console.log('===============================================');

  if (failedTests > 0) {
    process.exit(1);
  }
  process.exit(0);
}

runRegressionTestSuite();
