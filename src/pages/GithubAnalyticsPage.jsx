import React, { useState } from 'react';
import {
  Github,
  MapPin,
  Calendar,
  Users,
  FolderGit2,
  Star,
  GitFork,
  Search,
  ExternalLink,
  Info,
  SlidersHorizontal,
  Clock,
  Terminal,
} from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import ChartCard from '../components/ui/ChartCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import ErrorState from '../components/ui/ErrorState';
import { useUser } from '../context/UserContext';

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

export default function GithubAnalyticsPage() {
  const { githubData, loading, error, username, loadUserData } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updated'); // updated, stars, forks

  if (loading) {
    return (
      <div className="space-y-6 font-mono">
        <LoadingSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LoadingSkeleton type="stat" />
          <LoadingSkeleton type="stat" />
          <LoadingSkeleton type="stat" />
        </div>
      </div>
    );
  }

  if (error && !githubData) {
    return <ErrorState message={error} onRetry={() => loadUserData(username)} />;
  }

  const profile = githubData?.profile || {};
  const repos = githubData?.repos || [];
  const isDemo = githubData?.isDemo;

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);
  const mostStarred = [...repos].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))[0];

  // Search and Sort Filtering
  const filteredRepos = repos
    .filter((r) => r.name.toLowerCase().includes(searchTerm.toLowerCase()) || (r.description && r.description.toLowerCase().includes(searchTerm.toLowerCase())))
    .sort((a, b) => {
      if (sortBy === 'stars') return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      if (sortBy === 'forks') return (b.forks_count || 0) - (a.forks_count || 0);
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

  const languages = githubData?.languages || {};

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-sans">
      {/* Rate limit / Demo Warning Banner if applicable */}
      {isDemo && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 text-xs font-mono flex items-center gap-2.5">
          <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            Currently viewing Demo GitHub Data. Enter a real username in Settings to fetch live public statistics.
          </span>
        </div>
      )}

      {/* GitHub Profile Banner */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <img
            src={profile.avatar_url || 'https://github.com/github.png'}
            alt={profile.name || username}
            className="w-13 h-13 rounded-full border-2 border-emerald-500/80 object-cover shrink-0"
          />
          <div>
            <div className="flex items-center gap-2 font-mono">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {profile.name || profile.login || username}
              </h2>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30">
                @{profile.login || username}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
              {profile.bio || 'No public bio specified on GitHub.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {profile.location}
                </span>
              )}
              {profile.created_at && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Joined {new Date(profile.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                {profile.followers || 0} Followers &bull; {profile.following || 0} Following
              </span>
            </div>
          </div>
        </div>

        <a
          href={profile.html_url || `https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-750 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 shrink-0 border border-slate-800 dark:border-slate-700 cursor-pointer"
        >
          <Github className="w-4 h-4 text-emerald-400" />
          <span>View GitHub Profile</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Top 3 Repo Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Repositories"
          value={profile.public_repos || repos.length}
          icon={FolderGit2}
          sourceTag="GitHub API"
          color="emerald"
        />
        <StatCard
          title="Total Stars Earned"
          value={totalStars}
          icon={Star}
          sourceTag="GitHub API"
          color="amber"
        />
        <StatCard
          title="Total Forks"
          value={totalForks}
          icon={GitFork}
          sourceTag="GitHub API"
          color="blue"
        />
      </div>

      {/* Language Breakdown Section */}
      <ChartCard title="Language Analytics" subtitle="Primary programming languages across repositories">
        <div className="space-y-3 pt-2">
          {Object.entries(languages).length === 0 ? (
            <p className="text-xs text-slate-400 font-mono">No language statistics found.</p>
          ) : (
            <>
              {/* Stacked Progress Bar */}
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-750 flex overflow-hidden">
                {Object.entries(languages).map(([lang, pct]) => (
                  <div
                    key={lang}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: LANG_COLORS[lang] || LANG_COLORS.Other,
                    }}
                    title={`${lang}: ${pct}%`}
                    className="h-full transition-all"
                  />
                ))}
              </div>

              {/* Legend List */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-mono">
                {Object.entries(languages).map(([lang, pct]) => (
                  <div key={lang} className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: LANG_COLORS[lang] || LANG_COLORS.Other }}
                    />
                    <span className="font-bold text-slate-800 dark:text-slate-200">{lang}</span>
                    <span className="text-slate-400 dark:text-slate-500">{pct}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </ChartCard>

      {/* Repositories Search and List */}
      <div className="space-y-4 font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Public Repositories ({filteredRepos.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mostStarred ? `Most starred: ${mostStarred.name} (${mostStarred.stargazers_count} stars)` : 'Browse repositories'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search repos..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono"
              />
            </div>

            {/* Sorting dropdown */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-hidden cursor-pointer"
              >
                <option value="updated">Recently Updated</option>
                <option value="stars">Most Starred</option>
                <option value="forks">Most Forked</option>
              </select>
            </div>
          </div>
        </div>

        {/* Repos Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRepos.map((repo) => (
            <div
              key={repo.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-sm text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-mono truncate"
                  >
                    {repo.name}
                  </a>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    Updated {new Date(repo.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed font-sans">
                  {repo.description || 'No repository description available.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: LANG_COLORS[repo.language] || LANG_COLORS.Other }}
                  />
                  {repo.language || 'Plain Text'}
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
          ))}
        </div>
      </div>
    </div>
  );
}

