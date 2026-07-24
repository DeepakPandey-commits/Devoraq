import { runSyncForUser } from '../server/services/syncEngine.js';

const mockUser = { id: 'gh_deepakpandey-commits', username: 'DeepakPandey-commits' };
const mockConnectedPlatforms = {
  leetcode: {
    username: 'DeepakPandeyy',
    status: 'Connected',
    solvedCount: 0
  }
};

runSyncForUser(mockUser, mockConnectedPlatforms, [])
  .then(res => {
    console.log('SYNC ENGINE RESULT:', JSON.stringify(res, null, 2));
  })
  .catch(err => {
    console.error('ERROR:', err);
  });
