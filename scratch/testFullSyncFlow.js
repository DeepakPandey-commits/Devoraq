import express from 'express';
import session from 'express-session';
import authRoutes from '../server/routes/authRoutes.js';
import syncRoutes from '../server/routes/syncRoutes.js';

const app = express();
app.use(express.json());
app.use(session({
  secret: 'test_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: false }
}));

app.use('/api/auth', authRoutes);
app.use('/api/sync', syncRoutes);

const server = app.listen(5099, async () => {
  try {
    console.log('Test server started on port 5099');
    
    // Step 1: Login
    const loginRes = await fetch('http://localhost:5099/api/auth/github-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'DeepakPandey-commits' }),
    });

    const cookie = loginRes.headers.get('set-cookie');
    const loginData = await loginRes.json();
    console.log('STEP 1 LOGIN RESULT:', loginRes.status, loginData.success, 'Cookie:', !!cookie);

    // Step 2: Auth Me check
    const meRes = await fetch('http://localhost:5099/api/auth/me', {
      headers: { cookie },
    });
    const meData = await meRes.json();
    console.log('STEP 2 ME RESULT:', meRes.status, meData);

    // Step 3: Run Sync for LeetCode
    const syncRes = await fetch('http://localhost:5099/api/sync/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({
        connectedPlatforms: {
          leetcode: { username: 'DeepakPandeyy', status: 'Connected' },
        },
      }),
    });

    const syncData = await syncRes.json();
    console.log('STEP 3 SYNC RESULT STATUS:', syncRes.status);
    console.log('UPDATED LEETCODE PLATFORM:', JSON.stringify(syncData.updatedPlatforms?.leetcode, null, 2));

  } catch (err) {
    console.error('TEST ERROR:', err);
  } finally {
    server.close();
  }
});
