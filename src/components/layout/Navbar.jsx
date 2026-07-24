import React, { useState } from 'react';
import {
  Menu,
  Sun,
  Moon,
  Search,
  Share2,
  Bell,
  Github,
  CheckCircle2,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';

export default function Navbar({ onMenuClick, onOpenCommandPalette, onOpenShareModal }) {
  const { theme, toggleTheme } = useTheme();
  const { githubData, username } = useUser();
  const [showNotifications, setShowNotifications] = useState(false);

  const isDemo = githubData?.isDemo || username === 'demo';
  const profile = githubData?.profile || {};

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60 sticky top-0 z-30 px-4 lg:px-6 flex items-center justify-between transition-colors duration-200">
      {/* Left section: Mobile menu button + Command Palette Trigger */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Command Palette Trigger Button */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-emerald-500/50 transition-all text-xs font-mono font-medium w-48 sm:w-64 justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span className="text-slate-500 dark:text-slate-400">Search or command...</span>
          </div>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded text-slate-400 dark:text-slate-400 font-bold shadow-2xs">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right section: Actions, Theme Toggle, Profile summary */}
      <div className="flex items-center gap-2">
        {/* Share Developer Profile Card Button */}
        <button
          onClick={onOpenShareModal}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Dev Card</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 font-mono">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Notifications
                </h4>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">
                  2 New
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 text-xs">
                  <div className="p-1 rounded bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200 leading-tight">
                      GitHub Profile Sync Complete
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-snug">
                      Repositories and language statistics synced for @{profile.login || username}.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-xs">
                  <div className="p-1 rounded bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400 shrink-0 mt-0.5">
                    <Bell className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200 leading-tight">
                      DSA Streak Active!
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 leading-snug">
                      Log today's solved problem to maintain your daily streak.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Vertical Divider */}
        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* GitHub User Profile Indicator */}
        <div className="flex items-center gap-2 pl-1">
          <img
            src={profile.avatar_url || 'https://github.com/github.png'}
            alt={profile.name || username}
            className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
          />
          <div className="hidden md:block text-left leading-tight font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[110px]">
                {profile.name || profile.login || username}
              </span>
              {isDemo && (
                <span className="text-[9px] font-mono px-1 py-0.2 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 rounded font-bold border border-amber-200 dark:border-amber-800">
                  DEMO
                </span>
              )}
            </div>
            <a
              href={profile.html_url || `https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-0.5"
            >
              @{profile.login || username}
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

