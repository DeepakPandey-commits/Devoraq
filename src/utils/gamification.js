export const LEVELS = [
  { level: 1, title: "Rookie", minXp: 0, maxXp: 100 },
  { level: 2, title: "Explorer", minXp: 100, maxXp: 250 },
  { level: 3, title: "Builder", minXp: 250, maxXp: 500 },
  { level: 4, title: "Developer", minXp: 500, maxXp: 1000 },
  { level: 5, title: "Engineer", minXp: 1000, maxXp: 2000 },
  { level: 6, title: "Code Ninja", minXp: 2000, maxXp: 3500 },
  { level: 7, title: "Architect", minXp: 3500, maxXp: Infinity },
];

export const BADGE_DEFINITIONS = [
  {
    id: "first_problem",
    title: "First Step",
    description: "Solve your very first DSA problem",
    icon: "Target",
    check: (problems) => problems.length >= 1,
  },
  {
    id: "leetcode_explorer",
    title: "LeetCode Explorer",
    description: "Solve 10+ LeetCode problems",
    icon: "Award",
    check: (problems) => problems.filter(p => p.platform === 'LeetCode').length >= 10,
  },
  {
    id: "neetcode_75",
    title: "Blind 75 Conqueror",
    description: "Complete 25+ problems on the Blind 75 Roadmap",
    icon: "Zap",
    check: (problems) => problems.filter(p => p.roadmaps && p.roadmaps.includes('Blind 75')).length >= 25,
  },
  {
    id: "neetcode_150",
    title: "NeetCode 150 Master",
    description: "Complete 50+ problems on NeetCode 150",
    icon: "Crown",
    check: (problems) => problems.filter(p => p.roadmaps && p.roadmaps.includes('NeetCode 150')).length >= 50,
  },
  {
    id: "hundred_problems",
    title: "Centurion",
    description: "Solve 100 unique DSA problems across platforms",
    icon: "Crown",
    check: (problems) => problems.length >= 100,
  },
  {
    id: "competitive_coder",
    title: "Competitive Coder",
    description: "Solve problems on Codeforces, CodeChef, or AtCoder",
    icon: "ShieldAlert",
    check: (problems) => problems.some(p => ['Codeforces', 'CodeChef', 'AtCoder'].includes(p.platform)),
  },
  {
    id: "dp_warrior",
    title: "DP Warrior",
    description: "Solve 5+ Dynamic Programming problems",
    icon: "ShieldAlert",
    check: (problems) => problems.filter(p => p.topic.includes('Dynamic Programming')).length >= 5,
  },
  {
    id: "graph_explorer",
    title: "Graph Explorer",
    description: "Solve 5+ Graph or Tree problems",
    icon: "Compass",
    check: (problems) => problems.filter(p => p.topic.includes('Graph') || p.topic.includes('Tree')).length >= 5,
  },
  {
    id: "streak_7",
    title: "7-Day Streak",
    description: "Maintain a 7-day coding streak",
    icon: "Flame",
    check: (_, streak) => streak >= 7,
  },
  {
    id: "streak_30",
    title: "30-Day Streak",
    description: "Maintain a 30-day continuous coding streak",
    icon: "Flame",
    check: (_, streak) => streak >= 30,
  },
];

export function calculateXp(problems = [], featuredProjectsCount = 0) {
  let xp = 0;
  problems.forEach(p => {
    if (p.difficulty === 'Easy') xp += 10;
    else if (p.difficulty === 'Medium') xp += 25;
    else if (p.difficulty === 'Hard') xp += 50;
    else xp += 15;
  });
  xp += featuredProjectsCount * 30;
  return xp;
}

export function getCurrentLevel(xp) {
  const current = LEVELS.find(l => xp >= l.minXp && xp < l.maxXp) || LEVELS[LEVELS.length - 1];
  const nextLevel = LEVELS.find(l => l.level === current.level + 1);
  
  let progressPct = 100;
  if (nextLevel) {
    const xpInLevel = xp - current.minXp;
    const levelRange = current.maxXp - current.minXp;
    progressPct = Math.min(100, Math.max(0, Math.round((xpInLevel / levelRange) * 100)));
  }

  return {
    ...current,
    currentXp: xp,
    nextLevelXp: current.maxXp,
    progressPct,
  };
}

export function getUnlockedBadges(problems = [], streak = 0) {
  return BADGE_DEFINITIONS.map(badge => {
    const isUnlocked = badge.check(problems, streak);
    return {
      ...badge,
      unlocked: isUnlocked,
    };
  });
}
