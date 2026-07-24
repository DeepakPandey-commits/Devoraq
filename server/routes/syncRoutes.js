import express from 'express';
import { runSyncForUser } from '../services/syncEngine.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { query, isDbConnected } from '../db/db.js';

const router = express.Router();

// Rate Limiter: max 10 sync runs per 5 minutes per user
const syncRateLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 10,
  message: 'Platform sync rate limit exceeded. Please wait a few minutes before syncing again.',
});

function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Authentication required' });
}

/**
 * Trigger SyncEngine for authenticated user and persist results to PostgreSQL
 */
router.post('/run', requireAuth, syncRateLimiter, async (req, res) => {
  const user = req.session.user;
  const { connectedPlatforms, existingProblems } = req.body;

  // Bounded input payload validation
  const safePlatforms = (connectedPlatforms && typeof connectedPlatforms === 'object') ? connectedPlatforms : {};
  const safeProblems = Array.isArray(existingProblems) ? existingProblems.slice(0, 2000) : [];

  try {
    const syncResult = await runSyncForUser(user, safePlatforms, safeProblems);

    // Auto-persist updated platform snapshots to PostgreSQL
    if (isDbConnected() && syncResult.updatedPlatforms) {
      for (const [pKey, pVal] of Object.entries(syncResult.updatedPlatforms)) {
        if (!pVal || !pVal.username || pVal.status === 'Not Connected') continue;
        const pId = `cp_${user.id}_${pKey}`;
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
          user.id,
          pKey,
          pVal.username,
          pVal.status || 'Connected',
          pVal.solvedCount || 0,
          pVal.easySolved || 0,
          pVal.mediumSolved || 0,
          pVal.hardSolved || 0,
          pVal.ranking || 'Connected',
          JSON.stringify(pVal.provenance || {}),
          pVal.lastSyncedAt ? new Date(pVal.lastSyncedAt) : new Date(),
        ]).catch(e => console.warn(`[syncRoutes] Platform DB save error (${pKey}):`, e.message));
      }
    }

    // Auto-persist newly fetched problems to PostgreSQL
    if (isDbConnected() && Array.isArray(syncResult.newlyFetchedProblems) && syncResult.newlyFetchedProblems.length > 0) {
      for (const prob of syncResult.newlyFetchedProblems) {
        if (!prob || !prob.id) continue;
        await query(`
          INSERT INTO dsa_problems (id, user_id, name, platform, difficulty, topic, url, date_solved, sync_method)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (user_id, id) DO NOTHING
        `, [
          prob.id,
          user.id,
          prob.name || 'Problem',
          prob.platform || 'General',
          prob.difficulty || 'Easy',
          prob.topic || 'DSA',
          prob.url || '',
          prob.dateSolved || new Date().toISOString().slice(0, 10),
          prob.syncMethod || 'Automatically Synced'
        ]).catch(e => console.warn(`[syncRoutes] Problem DB save error (${prob.id}):`, e.message));
      }
    }

    res.json({
      success: true,
      ...syncResult,
    });
  } catch (err) {
    res.status(500).json({ error: `Sync error: ${err.message}` });
  }
});

export default router;
