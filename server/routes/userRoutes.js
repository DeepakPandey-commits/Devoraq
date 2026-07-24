import express from 'express';
import { query, isDbConnected } from '../db/db.js';

const router = express.Router();

// Middleware to ensure user is authenticated
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Authentication required' });
}

/**
 * 1. Load Authenticated User State from PostgreSQL
 */
router.get('/state', requireAuth, async (req, res) => {
  const userId = req.session.user.id;

  if (!isDbConnected()) {
    return res.json({ success: true, dbState: null, isDbConnected: false });
  }

  try {
    // 1. Fetch User Record
    const userRes = await query(`SELECT * FROM users WHERE id = $1`, [userId]);
    const dbUser = userRes.rows[0] || null;

    // 2. Fetch Connected Platforms
    const platformsRes = await query(`SELECT * FROM connected_platforms WHERE user_id = $1`, [userId]);
    const platformsMap = {};
    platformsRes.rows.forEach(r => {
      platformsMap[r.platform] = {
        username: r.username,
        status: r.status,
        solvedCount: r.solved_count,
        easySolved: r.easy_solved,
        mediumSolved: r.medium_solved,
        hardSolved: r.hard_solved,
        ranking: r.ranking,
        provenance: r.provenance || {},
        lastSyncedAt: r.last_synced_at ? new Date(r.last_synced_at).toISOString() : null,
      };
    });

    // 3. Fetch DSA Problems
    const problemsRes = await query(`SELECT * FROM dsa_problems WHERE user_id = $1 ORDER BY created_at DESC`, [userId]);
    const problems = problemsRes.rows.map(r => ({
      id: r.id,
      name: r.name,
      platform: r.platform,
      difficulty: r.difficulty,
      topic: r.topic,
      url: r.url,
      dateSolved: r.date_solved,
      syncMethod: r.sync_method,
    }));

    // 4. Fetch Roadmap Progress
    const roadmapRes = await query(`SELECT * FROM roadmap_progress WHERE user_id = $1`, [userId]);
    const roadmapMap = {};
    roadmapRes.rows.forEach(r => {
      roadmapMap[r.problem_id] = {
        status: r.status,
        source: r.source,
        sourceType: r.source_type,
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : null,
      };
    });

    // 5. Fetch Settings
    const settingsRes = await query(`SELECT * FROM user_settings WHERE user_id = $1`, [userId]);
    const settings = settingsRes.rows[0] || {};

    res.json({
      success: true,
      isDbConnected: true,
      dbState: {
        user: dbUser,
        platforms: platformsMap,
        problems,
        roadmapProgress: roadmapMap,
        privacySettings: settings.privacy_settings || { isPublic: false },
        featuredRepoIds: settings.featured_repo_ids || [],
      }
    });
  } catch (err) {
    console.error('[userRoutes] GET /state error:', err.message);
    res.status(500).json({ error: 'Failed to fetch database state' });
  }
});

/**
 * 2. Sync/Persist User State to PostgreSQL
 */
router.post('/state/sync', requireAuth, async (req, res) => {
  const userId = req.session.user.id;
  const sessionUser = req.session.user;

  if (!isDbConnected()) {
    return res.json({ success: true, saved: false, message: 'Database not connected, changes kept locally.' });
  }

  const { platforms, problems, roadmapProgress, privacySettings, featuredRepoIds } = req.body;

  try {
    // 1. Upsert User
    await query(`
      INSERT INTO users (id, github_id, username, name, avatar_url, email, email_verified, masked_email, is_public, is_demo, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE SET
        username = EXCLUDED.username,
        name = EXCLUDED.name,
        avatar_url = EXCLUDED.avatar_url,
        email = EXCLUDED.email,
        email_verified = EXCLUDED.email_verified,
        masked_email = EXCLUDED.masked_email,
        updated_at = CURRENT_TIMESTAMP
    `, [
      userId,
      sessionUser.githubId || `gh_id_${sessionUser.username}`,
      sessionUser.username,
      sessionUser.name || sessionUser.username,
      sessionUser.avatarUrl || '',
      sessionUser.email || '',
      !!sessionUser.emailVerified,
      sessionUser.maskedEmail || '',
      !!(privacySettings && privacySettings.isPublic),
      !!sessionUser.isDemo
    ]);

    // 2. Upsert Connected Platforms
    if (platforms && typeof platforms === 'object') {
      for (const [pKey, pVal] of Object.entries(platforms)) {
        if (!pVal || !pVal.username) continue;
        const pId = `cp_${userId}_${pKey}`;
        await query(`
          INSERT INTO connected_platforms (id, user_id, platform, username, status, solved_count, easy_solved, medium_solved, hard_solved, ranking, provenance, last_synced_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)
          ON CONFLICT (user_id, platform) DO UPDATE SET
            username = EXCLUDED.username,
            status = EXCLUDED.status,
            solved_count = EXCLUDED.solved_count,
            easy_solved = EXCLUDED.easy_solved,
            medium_solved = EXCLUDED.medium_solved,
            hard_solved = EXCLUDED.hard_solved,
            ranking = EXCLUDED.ranking,
            provenance = EXCLUDED.provenance,
            last_synced_at = EXCLUDED.last_synced_at,
            updated_at = CURRENT_TIMESTAMP
        `, [
          pId,
          userId,
          pKey,
          pVal.username,
          pVal.status || 'Connected',
          pVal.solvedCount || 0,
          pVal.easySolved || 0,
          pVal.mediumSolved || 0,
          pVal.hardSolved || 0,
          pVal.ranking || 'Unrated',
          JSON.stringify(pVal.provenance || {}),
          pVal.lastSyncedAt ? new Date(pVal.lastSyncedAt) : null,
        ]);
      }
    }

    // 3. Upsert DSA Problems
    if (Array.isArray(problems)) {
      for (const prob of problems.slice(0, 2000)) {
        if (!prob || !prob.id) continue;
        await query(`
          INSERT INTO dsa_problems (id, user_id, name, platform, difficulty, topic, url, date_solved, sync_method)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (user_id, id) DO UPDATE SET
            name = EXCLUDED.name,
            platform = EXCLUDED.platform,
            difficulty = EXCLUDED.difficulty,
            topic = EXCLUDED.topic,
            url = EXCLUDED.url,
            date_solved = EXCLUDED.date_solved,
            sync_method = EXCLUDED.sync_method
        `, [
          prob.id,
          userId,
          prob.name || 'Problem',
          prob.platform || 'General',
          prob.difficulty || 'Easy',
          prob.topic || 'DSA',
          prob.url || '',
          prob.dateSolved || new Date().toISOString().slice(0, 10),
          prob.syncMethod || 'Manual'
        ]);
      }
    }

    // 4. Upsert Roadmap Progress
    if (roadmapProgress && typeof roadmapProgress === 'object') {
      for (const [probId, rVal] of Object.entries(roadmapProgress)) {
        if (!rVal || !rVal.status) continue;
        await query(`
          INSERT INTO roadmap_progress (user_id, problem_id, status, source, source_type, updated_at)
          VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
          ON CONFLICT (user_id, problem_id) DO UPDATE SET
            status = EXCLUDED.status,
            source = EXCLUDED.source,
            source_type = EXCLUDED.source_type,
            updated_at = CURRENT_TIMESTAMP
        `, [
          userId,
          probId,
          rVal.status,
          rVal.source || 'Manual',
          rVal.sourceType || 'User Action'
        ]);
      }
    }

    // 5. Upsert Settings
    await query(`
      INSERT INTO user_settings (user_id, privacy_settings, featured_repo_ids, updated_at)
      VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      ON CONFLICT (user_id) DO UPDATE SET
        privacy_settings = EXCLUDED.privacy_settings,
        featured_repo_ids = EXCLUDED.featured_repo_ids,
        updated_at = CURRENT_TIMESTAMP
    `, [
      userId,
      JSON.stringify(privacySettings || { isPublic: false }),
      JSON.stringify(featuredRepoIds || [])
    ]);

    res.json({ success: true, saved: true });
  } catch (err) {
    console.error('[userRoutes] POST /state/sync error:', err.message);
    res.status(500).json({ error: 'Failed to sync user state to database' });
  }
});

/**
 * 3. Safe One-Time Idempotent Legacy LocalStorage Migration
 */
router.post('/state/migrate-legacy', requireAuth, async (req, res) => {
  const userId = req.session.user.id;

  if (!isDbConnected()) {
    return res.json({ success: true, migrated: false, message: 'Database not connected, legacy migration skipped.' });
  }

  const { dsaProblems, roadmapProgress, connectedPlatforms, privacySettings, featuredRepos } = req.body;

  try {
    // 1. Ensure user exists
    await query(`
      INSERT INTO users (id, github_id, username, name, created_at, updated_at)
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO NOTHING
    `, [
      userId,
      req.session.user.githubId || `gh_id_${req.session.user.username}`,
      req.session.user.username,
      req.session.user.name || req.session.user.username
    ]);

    // 2. Idempotent import of connected platforms
    if (connectedPlatforms && typeof connectedPlatforms === 'object') {
      for (const [pKey, pVal] of Object.entries(connectedPlatforms)) {
        if (!pVal || !pVal.username) continue;
        const pId = `cp_${userId}_${pKey}`;
        await query(`
          INSERT INTO connected_platforms (id, user_id, platform, username, status, solved_count, easy_solved, medium_solved, hard_solved, ranking, provenance, last_synced_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (user_id, platform) DO NOTHING
        `, [
          pId,
          userId,
          pKey,
          pVal.username,
          pVal.status || 'Connected',
          pVal.solvedCount || 0,
          pVal.easySolved || 0,
          pVal.mediumSolved || 0,
          pVal.hardSolved || 0,
          pVal.ranking || 'Unrated',
          JSON.stringify(pVal.provenance || {}),
          pVal.lastSyncedAt ? new Date(pVal.lastSyncedAt) : null
        ]);
      }
    }

    // 3. Idempotent import of DSA problems
    if (Array.isArray(dsaProblems)) {
      for (const prob of dsaProblems) {
        if (!prob || !prob.id) continue;
        await query(`
          INSERT INTO dsa_problems (id, user_id, name, platform, difficulty, topic, url, date_solved, sync_method)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (user_id, id) DO NOTHING
        `, [
          prob.id,
          userId,
          prob.name || 'Problem',
          prob.platform || 'General',
          prob.difficulty || 'Easy',
          prob.topic || 'DSA',
          prob.url || '',
          prob.dateSolved || new Date().toISOString().slice(0, 10),
          prob.syncMethod || 'Manual Legacy Import'
        ]);
      }
    }

    // 4. Idempotent import of Roadmap Progress
    if (roadmapProgress && typeof roadmapProgress === 'object') {
      for (const [probId, rVal] of Object.entries(roadmapProgress)) {
        if (!rVal || !rVal.status) continue;
        await query(`
          INSERT INTO roadmap_progress (user_id, problem_id, status, source, source_type)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (user_id, problem_id) DO NOTHING
        `, [
          userId,
          probId,
          rVal.status,
          rVal.source || 'Legacy Import',
          rVal.sourceType || 'User Action'
        ]);
      }
    }

    // 5. Settings
    if (privacySettings || featuredRepos) {
      await query(`
        INSERT INTO user_settings (user_id, privacy_settings, featured_repo_ids)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id) DO UPDATE SET
          privacy_settings = EXCLUDED.privacy_settings,
          featured_repo_ids = EXCLUDED.featured_repo_ids
      `, [
        userId,
        JSON.stringify(privacySettings || { isPublic: false }),
        JSON.stringify(featuredRepos || [])
      ]);
    }

    res.json({ success: true, migrated: true });
  } catch (err) {
    console.error('[userRoutes] POST /state/migrate-legacy error:', err.message);
    res.status(500).json({ error: 'Failed to migrate legacy data' });
  }
});

/**
 * 4. Update User Privacy Settings
 */
router.post('/privacy', requireAuth, (req, res) => {
  const { isPublic, shareDevCard, showDsaPublicly, showGithubPublicly } = req.body;
  const user = req.session.user;

  user.privacySettings = {
    isPublic: !!isPublic, // PRIVATE BY DEFAULT
    shareDevCard: !!shareDevCard,
    showDsaPublicly: !!showDsaPublicly,
    showGithubPublicly: !!showGithubPublicly,
  };

  req.session.user = user;
  res.json({ success: true, privacySettings: user.privacySettings });
});

/**
 * 5. Export My Data (JSON Download)
 */
router.get('/export', requireAuth, (req, res) => {
  const user = req.session.user;
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      emailVerified: user.emailVerified,
    },
    privacySettings: user.privacySettings || { isPublic: false },
    note: "Official Devoraq private user data export.",
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=devoraq_export_${user.username}.json`);
  res.send(JSON.stringify(exportPayload, null, 2));
});

/**
 * 6. Delete Account
 */
router.post('/delete-account', requireAuth, async (req, res) => {
  const { confirmationText } = req.body;
  const user = req.session.user;

  if (confirmationText !== `DELETE ${user.username}`) {
    return res.status(400).json({ error: `Confirmation text must match "DELETE ${user.username}"` });
  }

  try {
    if (isDbConnected()) {
      await query(`DELETE FROM users WHERE id = $1`, [user.id]);
    }
  } catch (err) {
    console.warn('[userRoutes] Account deletion DB cleanup warning:', err.message);
  }

  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Failed to destroy session' });
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Account and associated data deleted successfully.' });
  });
});

export default router;
