import React, { useState } from 'react';
import {
  FolderGit2,
  Users,
  Star,
  Code2,
  Activity,
  Sparkles,
  HelpCircle,
  ExternalLink,
  GitFork,
  Clock,
  Info,
  ChevronRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import ChartCard from '../components/ui/ChartCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import ErrorState from '../components/ui/ErrorState';
import Modal from '../components/ui/Modal';
import { useUser } from '../context/UserContext';
import { useDsa } from '../context/DsaContext';
import { usePlatforms } from '../context/PlatformContext';
import { getDerivedDsaStats } from '../services/dsaStatsService';

const LANG_COLORS = {
  JavaScript: '#f7df1e',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  PHP: '#4F5D95',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Other: '#6e7681',
};

/**
 * Helper function to compute rolling time-range activity chart data.
 * Supported ranges: '7D' | '1M' | '3M' | '6M' | '1Y'.
 * Uses ONLY verified timestamps from githubData.events (created_at) and problems (dateSolved).
 */
function getRollingActivityData(events = [], problems = [], range = '7D') {
  const now = new Date();
  const buckets = [];

  if (range === '7D') {
    // Latest 7 rolling calendar days (today - 6 days through today)
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const startMs = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
      const endMs = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();
      const label = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
      buckets.push({
        key: `d7-${i}`,
        label,
        startMs,
        endMs,
        githubActivity: 0,
        dsaActivity: 0,
        totalActivity: 0,
      });
    }
  } else if (range === '1M') {
    // Latest 30 rolling calendar days
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const startMs = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
      const endMs = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();
      const label = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
      buckets.push({
        key: `d30-${i}`,
        label,
        startMs,
        endMs,
        githubActivity: 0,
        dsaActivity: 0,
        totalActivity: 0,
      });
    }
  } else if (range === '3M') {
    // ~90 days aggregated in 12 weekly buckets
    for (let i = 11; i >= 0; i--) {
      const wEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7));
      const wStart = new Date(wEnd.getFullYear(), wEnd.getMonth(), wEnd.getDate() - 6);
      const startMs = new Date(wStart.getFullYear(), wStart.getMonth(), wStart.getDate(), 0, 0, 0, 0).getTime();
      const endMs = new Date(wEnd.getFullYear(), wEnd.getMonth(), wEnd.getDate(), 23, 59, 59, 999).getTime();
      const label = wStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      buckets.push({
        key: `w3m-${i}`,
        label,
        startMs,
        endMs,
        githubActivity: 0,
        dsaActivity: 0,
        totalActivity: 0,
      });
    }
  } else if (range === '6M') {
    // ~180 days aggregated in 26 weekly buckets
    for (let i = 25; i >= 0; i--) {
      const wEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7));
      const wStart = new Date(wEnd.getFullYear(), wEnd.getMonth(), wEnd.getDate() - 6);
      const startMs = new Date(wStart.getFullYear(), wStart.getMonth(), wStart.getDate(), 0, 0, 0, 0).getTime();
      const endMs = new Date(wEnd.getFullYear(), wEnd.getMonth(), wEnd.getDate(), 23, 59, 59, 999).getTime();
      const label = wStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      buckets.push({
        key: `w6m-${i}`,
        label,
        startMs,
        endMs,
        githubActivity: 0,
        dsaActivity: 0,
        totalActivity: 0,
      });
    }
  } else if (range === '1Y') {
    // 12 monthly buckets
    for (let i = 11; i >= 0; i--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1, 0, 0, 0, 0);
      const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
      const label = mStart.toLocaleDateString(undefined, { month: 'short' });
      buckets.push({
        key: `m1y-${i}`,
        label,
        startMs: mStart.getTime(),
        endMs: mEnd.getTime(),
        githubActivity: 0,
        dsaActivity: 0,
        totalActivity: 0,
      });
    }
  }

  // Deduplication & Event Counting
  // 1. Process GitHub events with verified timestamps
  if (Array.isArray(events)) {
    events.forEach(e => {
      if (!e.created_at) return;
      const ms = new Date(e.created_at).getTime();
      if (isNaN(ms)) return;
      const bucket = buckets.find(b => ms >= b.startMs && ms <= b.endMs);
      if (bucket) {
        bucket.githubActivity += 1;
      }
    });
  }

  // 2. Process DSA problems solved with verified timestamps
  if (Array.isArray(problems)) {
    problems.forEach(p => {
      if (!p.dateSolved) return;
      const ms = new Date(p.dateSolved).getTime();
      if (isNaN(ms)) return;
      const bucket = buckets.find(b => ms >= b.startMs && ms <= b.endMs);
      if (bucket) {
        bucket.dsaActivity += 1;
      }
    });
  }

  // Calculate totalActivity for each bucket
  buckets.forEach(b => {
    b.totalActivity = b.githubActivity + b.dsaActivity;
  });

  return buckets;
}

/**
 * Custom Tooltip for Time-Range Activity Chart
 */
const CustomActivityTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg text-slate-100 font-mono text-xs shadow-xl space-y-1.5 min-w-[170px]">
        <p className="font-bold text-emerald-400 border-b border-slate-700/60 pb-1">
          {data.label}
        </p>
        <div className="flex items-center justify-between text-xs pt-0.5">
          <span className="text-slate-400">Total Activity:</span>
          <span className="font-bold text-white text-sm">{data.totalActivity}</span>
        </div>
        <div className="flex items-center justify-between text-[11px] pt-0.5 border-t border-slate-700/60">
          <span className="text-slate-400">GitHub Activity:</span>
          <span className="font-semibold text-emerald-400">{data.githubActivity}</span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">DSA Problems:</span>
          <span className="font-semibold text-purple-400">{data.dsaActivity}</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function OverviewPage() {
  const { githubData, loading, error, loadUserData, username, getDevPulseScore } = useUser();
  const { problems } = useDsa();
  const { platforms } = usePlatforms();
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  const [timeRange, setTimeRange] = useState('7D'); // '7D' | '1M' | '3M' | '6M' | '1Y'

  const dsaStats = getDerivedDsaStats({ problems, platforms });

  // Dynamic Greeting based on current local hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="space-y-6 font-mono">
        <div className="h-8 w-64 skeleton rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <LoadingSkeleton type="stat" />
          <LoadingSkeleton type="stat" />
          <LoadingSkeleton type="stat" />
          <LoadingSkeleton type="stat" />
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (error && !githubData) {
    return <ErrorState message={error} onRetry={() => loadUserData(username)} />;
  }

  const profile = githubData?.profile || {};
  const repos = githubData?.repos || [];
  const events = githubData?.events || [];
  const totalStars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
  const devPulseScore = getDevPulseScore({ problems });

  // Compute breakdown indicators based on actual data
  const dsaPoints = Math.min(100, Math.round((dsaStats.reportedSolvedTotal / 250) * 100));
  const githubPoints = Math.min(100, Math.round((repos.length / 20) * 100));
  const techBreadthPoints = Math.min(100, Object.keys(githubData?.languages || {}).length * 20);
  const consistencyPoints = Math.min(100, (dsaStats.indexedUniqueProblems > 0 ? 60 : 20) + (events.length > 0 ? 40 : 0));

  // Compute rolling time-range analytics data from verified events & problems
  const activityData = getRollingActivityData(events, problems, timeRange);
  const hasActivityData = activityData.some(d => d.totalActivity > 0);

  // X-Axis label tick interval based on selected time range
  const xAxisInterval = timeRange === '1M' ? 4 : timeRange === '6M' ? 3 : 0;

  // Language Donut Data
  const langData = Object.entries(githubData?.languages || {}).map(([lang, pct]) => ({
    name: lang,
    value: pct,
    color: LANG_COLORS[lang] || LANG_COLORS.Other,
  }));

  const recentRepos = repos.slice(0, 6);

  // Time range selector buttons
  const rangeSelector = (
    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200 dark:border-slate-700/80 font-mono text-xs">
      {['7D', '1M', '3M', '6M', '1Y'].map((r) => (
        <button
          key={r}
          onClick={() => setTimeRange(r)}
          className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${
            timeRange === r
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
          }`}
        >
          {r}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-sans">
      {/* Top Command Center Header */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono">
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30 uppercase tracking-wider">
              DEVELOPER COMMAND CENTER
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              Last synced {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-2 font-mono">
            {getGreeting()}, {profile.name || username}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono flex items-center gap-2">
            <span>@{profile.login || username}</span>
            <span>&bull;</span>
            <span>{profile.public_repos || repos.length} Public Repos</span>
            <span>&bull;</span>
            <span>{dsaStats.reportedSolvedTotal} DSA Solved</span>
          </p>
        </div>

        {/* Devoraq Score Card (Important & Compact) */}
        <div className="p-4 rounded-xl bg-slate-900 dark:bg-slate-850 border border-slate-800 text-white flex items-center gap-4 shrink-0 font-mono">
          <div className="text-center">
            <div className="text-2xl font-extrabold text-emerald-400 leading-none">
              {devPulseScore} <span className="text-xs text-slate-400 font-normal">/ 100</span>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block mt-1">
              Devoraq Score
            </span>
          </div>

          <div className="h-8 w-px bg-slate-750" />

          <button
            onClick={() => setIsScoreModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>Score Breakdown</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Public Repositories"
          value={profile.public_repos || repos.length}
          icon={FolderGit2}
          subtitle="Open source projects"
          sourceTag="GitHub API"
          color="emerald"
        />
        <StatCard
          title="Followers"
          value={profile.followers || 0}
          icon={Users}
          subtitle="GitHub network"
          sourceTag="GitHub API"
          color="blue"
        />
        <StatCard
          title="Total Stars"
          value={totalStars}
          icon={Star}
          subtitle={`Across ${repos.length} repos`}
          sourceTag="GitHub API"
          color="amber"
        />
        <StatCard
          title="Reported Solved Total"
          value={dsaStats.reportedSolvedTotal}
          icon={Code2}
          subtitle="Platform profiles sum"
          sourceTag="Platforms"
          color="purple"
        />
      </div>

      {/* Analytics Row: Developer Coding Activity + Language Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
        {/* Developer Activity Chart */}
        <div className="lg:col-span-2">
          <ChartCard
            title="Developer Coding Activity"
            subtitle={`Rolling time-range analytics (${timeRange})`}
            action={rangeSelector}
          >
            <div className="h-64 w-full pt-4">
              {!hasActivityData ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs font-mono">
                  <span>No recorded coding activity for this period.</span>
                  <span className="text-[11px] text-slate-500 mt-1">Log DSA problems or create GitHub commits to record activity.</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      interval={xAxisInterval}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                    />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip content={<CustomActivityTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="totalActivity"
                      name="Total Activity"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorCommits)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </ChartCard>
        </div>

        {/* Language Breakdown */}
        <div>
          <ChartCard
            title="Language Breakdown"
            subtitle="Distribution across public repositories"
          >
            <div className="space-y-4 pt-2">
              {langData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-slate-400 text-xs font-mono">
                  No repository language data available.
                </div>
              ) : (
                <>
                  {/* Ranked Language Bars */}
                  <div className="space-y-2.5">
                    {langData.slice(0, 5).map((lang) => (
                      <div key={lang.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lang.color }} />
                            <span className="font-bold text-slate-800 dark:text-slate-200">{lang.name}</span>
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">{lang.value}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${lang.value}%`, backgroundColor: lang.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* DSA & Problem Intelligence Panel */}
      <div className="space-y-4 pt-2 font-mono">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-emerald-500" />
          DSA & Problem Analytics Overview
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Platform Reported Solved */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Platform Reported Solved
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {dsaStats.reportedSolvedTotal}
              </span>
              <span className="text-xs text-slate-400">problems</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-2">
              Cumulative solved total reported across connected platforms.
            </p>
          </div>

          {/* Difficulty Distribution */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Difficulty Distribution
            </span>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <span className="block text-emerald-600 dark:text-emerald-400 font-extrabold text-base">{dsaStats.easySolved}</span>
                <span className="text-[10px] text-slate-500">EASY</span>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/40 p-2 rounded-lg border border-amber-200 dark:border-amber-800">
                <span className="block text-amber-600 dark:text-amber-400 font-extrabold text-base">{dsaStats.mediumSolved}</span>
                <span className="text-[10px] text-slate-500">MEDIUM</span>
              </div>
              <div className="bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg border border-rose-200 dark:border-rose-800">
                <span className="block text-rose-600 dark:text-rose-400 font-extrabold text-base">{dsaStats.hardSolved}</span>
                <span className="text-[10px] text-slate-500">HARD</span>
              </div>
            </div>
          </div>

          {/* Indexed Unique Problems */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Indexed Unique Problems
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {dsaStats.indexedUniqueProblems}
              </span>
              <span className="text-xs text-slate-400">deduplicated</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-2">
              Problems with exact canonical identity for roadmap progress tracking.
            </p>
          </div>
        </div>

        {/* Provenance Explanation Banner */}
        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Metric Distinction:</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Platform-reported solved totals represent your aggregate profile statistics. Devoraq indexed unique problems are canonical deduplicated records used for roadmap tracking.
          </p>
        </div>
      </div>

      {/* Featured Repositories */}
      <div className="space-y-4 pt-2 font-mono">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-emerald-500" />
            Featured Repositories
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentRepos.length === 0 ? (
            <div className="col-span-3 p-8 text-center text-slate-400 text-xs">
              No public repositories found for this profile.
            </div>
          ) : (
            recentRepos.map((repo) => (
              <div
                key={repo.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white font-mono truncate">
                      {repo.name}
                    </h4>
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-emerald-500 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed font-sans">
                    {repo.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: LANG_COLORS[repo.language] || LANG_COLORS.Other }}
                    />
                    {repo.language || 'Code'}
                  </span>

                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400" />
                      {repo.stargazers_count || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork className="w-3.5 h-3.5 text-slate-400" />
                      {repo.forks_count || 0}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Devoraq Score Breakdown Modal */}
      <Modal
        isOpen={isScoreModalOpen}
        onClose={() => setIsScoreModalOpen(false)}
        title="Devoraq Score Breakdown"
      >
        <div className="space-y-4 font-mono">
          <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between border border-slate-800">
            <div>
              <span className="text-xs text-slate-400 block uppercase tracking-wider">Overall Score</span>
              <span className="text-3xl font-extrabold text-emerald-400">{devPulseScore} / 100</span>
            </div>
            <div className="px-3 py-1 rounded bg-emerald-950 text-emerald-300 text-xs font-bold border border-emerald-800">
              {devPulseScore >= 80 ? 'Master Engineer' : devPulseScore >= 60 ? 'Advanced Developer' : 'Intermediate Developer'}
            </div>
          </div>

          {/* Category Bars */}
          <div className="space-y-3 pt-2 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>DSA Performance ({dsaStats.reportedSolvedTotal} Solved)</span>
                <span>{dsaPoints} / 100</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${dsaPoints}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>GitHub Repositories ({repos.length} Repos)</span>
                <span>{githubPoints} / 100</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${githubPoints}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>Technology Breadth ({Object.keys(githubData?.languages || {}).length} Languages)</span>
                <span>{techBreadthPoints} / 100</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${techBreadthPoints}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>Coding Consistency</span>
                <span>{consistencyPoints} / 100</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${consistencyPoints}%` }} />
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 leading-relaxed">
            Formula evaluated dynamically from authenticated GitHub activity and verified DSA problem index.
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsScoreModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
            >
              Close Breakdown
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

