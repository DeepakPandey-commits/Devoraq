import { LeetCodeAdapter } from './leetcodeAdapter.js';
import { NeetCodeAdapter } from './neetcodeAdapter.js';
import { CodeforcesAdapter } from './codeforcesAdapter.js';
import { CodeChefAdapter } from './codechefAdapter.js';
import { HackerRankAdapter } from './hackerrankAdapter.js';
import { GFGAdapter } from './gfgAdapter.js';
import { AtCoderAdapter } from './atcoderAdapter.js';

export const PLATFORM_ADAPTERS = {
  leetcode: new LeetCodeAdapter(),
  neetcode: new NeetCodeAdapter(),
  codeforces: new CodeforcesAdapter(),
  codechef: new CodeChefAdapter(),
  hackerrank: new HackerRankAdapter(),
  gfg: new GFGAdapter(),
  atcoder: new AtCoderAdapter(),
};

export const SUPPORTED_PLATFORMS_LIST = [
  { id: 'leetcode', name: 'LeetCode', color: '#f97316' },
  { id: 'neetcode', name: 'NeetCode', color: '#10b981' },
  { id: 'codeforces', name: 'Codeforces', color: '#3b82f6' },
  { id: 'codechef', name: 'CodeChef', color: '#8b5cf6' },
  { id: 'hackerrank', name: 'HackerRank', color: '#06b6d4' },
  { id: 'gfg', name: 'GeeksforGeeks', color: '#22c55e' },
  { id: 'atcoder', name: 'AtCoder', color: '#a855f7' },
  { id: 'github', name: 'GitHub', color: '#64748b' },
];

export function getPlatformAdapter(platformId) {
  return PLATFORM_ADAPTERS[platformId.toLowerCase()] || null;
}
