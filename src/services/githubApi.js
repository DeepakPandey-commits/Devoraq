// GitHub REST API Service with Session Cache & Demo Fallbacks

const CACHE_PREFIX = 'devpulse_gh_cache_';
const CACHE_TTL = 15 * 60 * 1000; // 15 mins cache

export const DEMO_GITHUB_DATA = {
  isDemo: true,
  profile: {
    login: "alexdev",
    name: "Alex Rivera",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    html_url: "https://github.com",
    bio: "Full-stack Engineer | Open Source Contributor | Building high-scale web platforms & AI tools.",
    location: "San Francisco, CA",
    public_repos: 42,
    followers: 384,
    following: 112,
    created_at: "2021-03-15T08:30:00Z",
  },
  repos: [
    {
      id: 101,
      name: "hyper-flow",
      description: "High-performance reactive state stream processor for node & browser environments.",
      language: "TypeScript",
      stargazers_count: 142,
      forks_count: 28,
      updated_at: "2026-07-18T14:20:00Z",
      html_url: "https://github.com",
      homepage: "https://hyperflow.dev",
    },
    {
      id: 102,
      name: "ai-prompt-studio",
      description: "Visual workbench and playground for building, benchmarking, and testing LLM system prompts.",
      language: "JavaScript",
      stargazers_count: 98,
      forks_count: 15,
      updated_at: "2026-07-15T09:10:00Z",
      html_url: "https://github.com",
      homepage: "",
    },
    {
      id: 103,
      name: "fast-db-indexer",
      description: "Lightweight vector & key-value indexing store implemented in Rust with C bindings.",
      language: "Rust",
      stargazers_count: 215,
      forks_count: 34,
      updated_at: "2026-07-10T18:45:00Z",
      html_url: "https://github.com",
      homepage: "",
    },
    {
      id: 104,
      name: "devpulse-dashboard",
      description: "Personal developer command center for GitHub analytics and DSA tracking.",
      language: "JavaScript",
      stargazers_count: 64,
      forks_count: 8,
      updated_at: "2026-07-20T10:00:00Z",
      html_url: "https://github.com",
      homepage: "",
    },
    {
      id: 105,
      name: "algo-vault",
      description: "Curated collection of clean data structures and algorithmic implementations in Python & C++.",
      language: "Python",
      stargazers_count: 88,
      forks_count: 19,
      updated_at: "2026-06-28T12:00:00Z",
      html_url: "https://github.com",
      homepage: "",
    },
    {
      id: 106,
      name: "micro-gateway",
      description: "Edge API gateway for microservices with built-in rate limiting and JWT auth.",
      language: "Go",
      stargazers_count: 120,
      forks_count: 22,
      updated_at: "2026-06-14T15:30:00Z",
      html_url: "https://github.com",
      homepage: "",
    }
  ],
  languages: {
    "TypeScript": 35,
    "JavaScript": 25,
    "Python": 20,
    "Rust": 12,
    "Go": 8
  },
  events: Array.from({ length: 14 }).map((_, i) => ({
    id: `event-${i}`,
    type: i % 3 === 0 ? "PushEvent" : i % 3 === 1 ? "CreateEvent" : "WatchEvent",
    created_at: new Date(Date.now() - i * 86400000 * 1.5).toISOString(),
    repo: { name: "alexdev/hyper-flow" }
  }))
};

export async function fetchGitHubData(username) {
  if (!username || username.toLowerCase() === 'demo') {
    return DEMO_GITHUB_DATA;
  }

  const cleanUser = username.trim();
  const cacheKey = `${CACHE_PREFIX}${cleanUser.toLowerCase()}`;
  
  // Check session cache first
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < CACHE_TTL) {
        return parsed.data;
      }
    }
  } catch (e) {
    // ignore cache parse errors
  }

  try {
    const headers = { 'Accept': 'application/vnd.github.v3+json' };
    
    // 1. Fetch Profile
    const profileRes = await fetch(`https://api.github.com/users/${cleanUser}`, { headers });
    
    if (profileRes.status === 404) {
      throw new Error(`GitHub user "${cleanUser}" not found.`);
    }
    
    if (profileRes.status === 403) {
      const rateLimitRemaining = profileRes.headers.get('X-RateLimit-Remaining');
      if (rateLimitRemaining === '0') {
        throw new Error('GitHub API rate limit exceeded. Showing fallback demo data. Try again in an hour.');
      }
    }

    if (!profileRes.ok) {
      throw new Error(`GitHub API Error (${profileRes.status}): ${profileRes.statusText}`);
    }

    const profile = await profileRes.json();

    // 2. Fetch Public Repos
    const reposRes = await fetch(`https://api.github.com/users/${cleanUser}/repos?sort=updated&per_page=100`, { headers });
    let repos = [];
    if (reposRes.ok) {
      repos = await reposRes.json();
    }

    // 3. Fetch Recent Events for activity chart
    const eventsRes = await fetch(`https://api.github.com/users/${cleanUser}/events/public?per_page=30`, { headers });
    let events = [];
    if (eventsRes.ok) {
      events = await eventsRes.json();
    }

    // 4. Calculate Language Distribution
    const languages = {};
    repos.forEach(r => {
      if (r.language) {
        languages[r.language] = (languages[r.language] || 0) + 1;
      }
    });

    // Convert counts to relative percentages
    const totalLangRepos = Object.values(languages).reduce((a, b) => a + b, 0) || 1;
    const langPercentages = {};
    Object.entries(languages).forEach(([lang, count]) => {
      langPercentages[lang] = Math.round((count / totalLangRepos) * 100);
    });

    const resultData = {
      isDemo: false,
      profile,
      repos,
      events,
      languages: langPercentages,
    };

    // Cache the result
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({
        timestamp: Date.now(),
        data: resultData
      }));
    } catch (e) {}

    return resultData;

  } catch (err) {
    console.warn("GitHub fetch warning:", err.message);
    throw err;
  }
}
