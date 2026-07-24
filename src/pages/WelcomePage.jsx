import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Activity,
  Github,
  ArrowRight,
  Code2,
  Cpu,
  Trophy,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

import BrandLogo from '../components/ui/BrandLogo';

export default function WelcomePage() {
  const [inputUsername, setInputUsername] = useState('');
  const { loadUserData, loading } = useUser();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleAnalyze = async (e) => {
    e.preventDefault();
    const userToFetch = inputUsername.trim();
    if (!userToFetch) {
      addToast('Please enter a GitHub username or try the demo mode.', 'warning');
      return;
    }

    try {
      await loadUserData(userToFetch);
      addToast(`Profile loaded for @${userToFetch}`, 'success');
      navigate('/overview');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDemo = async () => {
    try {
      await loadUserData('demo');
      addToast('Loaded Demo Developer Dashboard', 'info');
      navigate('/overview');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-between p-6 md:p-12 transition-colors duration-200">
      {/* Brand Header */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between">
        <Link to="/" className="cursor-pointer hover:opacity-90 transition-opacity" title="Devoraq Home" aria-label="Devoraq Home">
          <BrandLogo size="md" showTagline={false} />
        </Link>
        <button
          onClick={handleDemo}
          className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-mono"
        >
          View Demo Dashboard &rarr;
        </button>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto w-full my-12 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Production-Grade Developer Command Center</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
            Your Developer Journey.{' '}
            <span className="text-emerald-600 dark:text-emerald-400 underline decoration-emerald-300/50 dark:decoration-emerald-700/50 underline-offset-8">
              Visualized.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Track your code, measure your growth, benchmark multi-language algorithms, and elevate your software engineering career.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleAnalyze} className="max-w-md mx-auto space-y-3">
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-slate-400">
              <Github className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={inputUsername}
              onChange={(e) => setInputUsername(e.target.value)}
              placeholder="Enter GitHub username (e.g. torvalds)"
              className="w-full pl-11 pr-32 py-3.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono shadow-sm"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {loading ? 'Fetching...' : 'Analyze Profile'}
              {!loading && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 font-mono">
            <span>Try: <button type="button" onClick={() => setInputUsername('gaearon')} className="underline hover:text-emerald-600">gaearon</button>, <button type="button" onClick={() => setInputUsername('octocat')} className="underline hover:text-emerald-600">octocat</button></span>
            <button type="button" onClick={handleDemo} className="underline hover:text-emerald-600">Explore Demo Mode</button>
          </div>
        </form>

        {/* Feature Preview Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-left pt-8">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="p-2 w-fit rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mb-3">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">GitHub Analytics</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              Real public repos, stars, forks, and language breakdowns.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="p-2 w-fit rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 mb-3">
              <Code2 className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">DSA Tracker</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              Log solved problems, track streaks, difficulties, and topics.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="p-2 w-fit rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 mb-3">
              <Cpu className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">AI Code Lab</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              Big-O time/space complexity analysis for 12+ programming languages.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="p-2 w-fit rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 mb-3">
              <Trophy className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Gamified Levels</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              Earn XP, level up from Rookie to Architect, and unlock badges.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full text-center text-xs text-slate-400 dark:text-slate-600 font-mono">
        Devoraq Workspace &bull; Powered by GitHub REST API & Multi-Language Static AI Engine
      </footer>
    </div>
  );
}
