import { getLeetCodeProfile } from '../server/adapters/leetcodeAdapter.js';

async function test() {
  try {
    console.log('Fetching LeetCode profile for DeepakPandeyy...');
    const result = await getLeetCodeProfile('DeepakPandeyy');
    console.log('RESULT:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('ERROR:', err);
  }
}

test();
