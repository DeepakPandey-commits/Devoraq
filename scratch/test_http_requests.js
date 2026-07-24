import http from 'http';

// Helper to make HTTP POST requests
function makePostRequest(urlPath, payload, cookies = []) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: urlPath,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length,
        'Cookie': cookies.join('; ')
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: JSON.parse(body)
        });
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function run() {
  console.log('--- Simulating Authentication and Sync ---');
  
  // 1. Login
  const loginRes = await makePostRequest('/api/auth/github-login', { username: 'DeepakPandey-commits' });
  console.log('Login Status:', loginRes.statusCode);
  console.log('User object:', loginRes.body);

  const cookies = loginRes.headers['set-cookie'] || [];
  console.log('Session Cookie:', cookies);

  // 2. Run Sync
  const syncPayload = {
    connectedPlatforms: {
      leetcode: {
        username: 'DeepakPandeyy',
        status: 'Connected',
        solvedCount: 0
      }
    },
    existingProblems: []
  };

  const syncRes = await makePostRequest('/api/sync/run', syncPayload, cookies);
  console.log('Sync Status:', syncRes.statusCode);
  console.log('Sync Response updatedPlatforms:', JSON.stringify(syncRes.body.updatedPlatforms, null, 2));
}

run().catch(console.error);
