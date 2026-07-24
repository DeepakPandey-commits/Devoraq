import React, { useState } from 'react';
import {
  FolderGit2,
  Star,
  GitFork,
  Search,
  ExternalLink,
  Pin,
  Globe,
  SlidersHorizontal,
  Sparkles,
  Inbox,
} from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import ErrorState from '../components/ui/ErrorState';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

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

export default function ProjectsPage() {
  const { githubData, loading, error, featuredRepoIds, toggleFeaturedRepo, loadUserData, username } = useUser();
  const { addToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLang, setSelectedLang] = useState('All');
  const [sortBy, setSortBy] = useState('stars'); // stars, updated

  // Defensive array checks
  const safeFeaturedRepoIds = Array.isArray(featuredRepoIds) ? featuredRepoIds : [];
  const repos = Array.isArray(githubData?.repos) ? githubData.repos : [];

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LoadingSkeleton type="card" />
          <LoadingSkeleton type="card" />
        </div>
      </div>
    );
  }

  if (error && repos.length === 0) {
    return (
      <ErrorState
        title="Unable to load projects"
        message={error}
        onRetry={() => loadUserData(username)}
      />
    );
  }

  const availableLangs = Array.from(new Set(repos.map(r => r?.language).filter(Boolean)));

  // Defensive Filter & Sort
  const filteredRepos = repos.filter(r => {
    if (!r) return false;
    const nameStr = (r.name || '').toLowerCase();
    const descStr = (r.description || '').toLowerCase();
    const q = searchTerm.toLowerCase();

    const matchesSearch = nameStr.includes(q) || descStr.includes(q);
    const matchesLang = selectedLang === 'All' || r.language === selectedLang;
    return matchesSearch && matchesLang;
  }).sort((a, b) => {
    if (sortBy === 'stars') return (b.stargazers_count || 0) - (a.stargazers_count || 0);
    return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
  });

  const featuredRepos = repos.filter(r => r && r.id && safeFeaturedRepoIds.includes(r.id));

  const handlePinToggle = (repo) => {
    if (!repo || !repo.id) return;
    const isPinning = !safeFeaturedRepoIds.includes(repo.id);
    if (toggleFeaturedRepo) {
      toggleFeaturedRepo(repo.id);
    }
    if (addToast) {
      addToast(
        isPinning ? `Pinned "${repo.name || 'Project'}" to Featured Projects!` : `Unpinned "${repo.name || 'Project'}"`,
        isPinning ? 'success' : 'info'
      );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <FolderGit2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            Project Showcase
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Public GitHub repositories, live demo links, and pinned featured projects
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StatCard
            title="Featured Projects"
            value={featuredRepos.length}
            icon={Sparkles}
            color="amber"
          />
        </div>
      </div>

      {/* Featured Projects Section */}
      {featuredRepos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Featured Projects ({featuredRepos.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredRepos.map((repo) => (
              <div
                key={`featured-${repo.id}`}
                className="p-5 rounded-xl bg-slate-800 text-white border border-emerald-500/40 shadow-xs relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-base text-emerald-300 font-mono truncate">
                      {repo.name}
                    </h4>
                    <button
                      onClick={() => handlePinToggle(repo)}
                      className="p-1.5 rounded-lg bg-emerald-900/60 text-amber-400 hover:text-white transition-colors"
                      title="Unpin Featured Project"
                    >
                      <Pin className="w-4 h-4 fill-amber-400" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {repo.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-800/80 flex items-center justify-between text-xs font-mono text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: LANG_COLORS[repo.language] || LANG_COLORS.Other }}
                    />
                    {repo.language || 'Code'}
                  </span>

                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-amber-300">
                      <Star className="w-3.5 h-3.5 fill-amber-300" />
                      {repo.stargazers_count || 0}
                    </span>
                    {repo.homepage && (
                      <a
                        href={repo.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-emerald-300 hover:underline"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        Demo
                      </a>
                    )}
                    {repo.html_url && (
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-slate-300 hover:text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Repositories Search and List */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            All Repositories ({filteredRepos.length})
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search projects..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono"
              />
            </div>

            {/* Language filter */}
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-700 dark:text-slate-300"
            >
              <option value="All">All Languages</option>
              {availableLangs.map(l => <option key={l} value={l}>{l}</option>)}
            </select>

            {/* Sorting filter */}
            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-700 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-hidden cursor-pointer"
              >
                <option value="stars">Most Starred</option>
                <option value="updated">Recently Updated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Empty State / Repos Grid */}
        {repos.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 font-mono">
            <Inbox className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">No repositories found yet.</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Your authenticated GitHub profile does not have any public repositories to display.
            </p>
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 font-mono">
            No projects match search term "{searchTerm}".
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRepos.map((repo) => {
              const isFeatured = safeFeaturedRepoIds.includes(repo.id);
              return (
                <div
                  key={repo.id}
                  className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white font-mono truncate">
                        {repo.name}
                      </h4>
                      <button
                        onClick={() => handlePinToggle(repo)}
                        className={`p-1 rounded transition-colors ${
                          isFeatured ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
                        }`}
                        title={isFeatured ? 'Featured Project' : 'Pin to Featured'}
                      >
                        <Pin className={`w-4 h-4 ${isFeatured ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {repo.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: LANG_COLORS[repo.language] || LANG_COLORS.Other }}
                        />
                        {repo.language || 'Code'}
                      </span>
                      {repo.updated_at && (
                        <span className="text-[10px] text-slate-400 hidden sm:inline">
                          {new Date(repo.updated_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400" />
                        {repo.stargazers_count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork className="w-3.5 h-3.5 text-slate-400" />
                        {repo.forks_count || 0}
                      </span>
                      {repo.homepage && (
                        <a
                          href={repo.homepage}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 text-[11px]"
                          title="Live Demo"
                        >
                          <Globe className="w-3 h-3" />
                        </a>
                      )}
                      {repo.html_url && (
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-emerald-600 transition-colors"
                          title="Repository Link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
