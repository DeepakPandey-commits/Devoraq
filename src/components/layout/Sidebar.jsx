import React from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Github,
  Code2,
  Cpu,
  FolderGit2,
  Settings,
  Activity,
  PlusCircle,
  Layers,
  LogOut,
  X,
  Terminal,
} from 'lucide-react';
import { useUser } from '../../context/UserContext';

import BrandLogo from '../ui/BrandLogo';

export default function Sidebar({ isOpen, onClose, onOpenLogModal }) {
  const { user, logout } = useUser();
  const navigate = useNavigate();

  const mainNavItems = [
    { path: '/overview', label: 'Overview', icon: LayoutDashboard },
    { path: '/github', label: 'GitHub Analytics', icon: Github },
    { path: '/platforms', label: 'Coding Platforms', icon: Layers },
    { path: '/dsa', label: 'DSA Tracker', icon: Code2 },
  ];

  const toolsNavItems = [
    { path: '/code-lab', label: 'AI Code Lab', icon: Cpu },
    { path: '/projects', label: 'Projects', icon: FolderGit2 },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between font-sans transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
            <Link
              to="/overview"
              onClick={() => {
                if (window.innerWidth < 1024 && onClose) onClose();
              }}
              className="group flex items-center gap-2.5 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 transition-opacity hover:opacity-90 cursor-pointer"
              title="Go to Devoraq Overview"
              aria-label="Go to Devoraq Overview"
            >
              <BrandLogo size="md" showTagline={true} />
            </Link>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Action Button: Log DSA Problem */}
          <div className="p-3">
            <button
              onClick={() => {
                if (onOpenLogModal) onOpenLogModal();
                if (onClose) onClose();
              }}
              className="w-full py-2 px-3 rounded-lg font-mono text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center justify-center gap-2 shadow-xs uppercase tracking-wider cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Log DSA Problem</span>
            </button>
          </div>

          {/* Navigation Section 1: Command Center */}
          <div className="px-3 pt-2">
            <span className="text-[10px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 block mb-1.5">
              Command Center
            </span>
            <nav className="space-y-0.5">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={handleNavClick}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-slate-750 dark:text-emerald-400 font-bold border-l-2 border-emerald-600 dark:border-emerald-400'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Navigation Section 2: Developer Tools */}
          <div className="px-3 pt-4">
            <span className="text-[10px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 block mb-1.5">
              Developer Tools
            </span>
            <nav className="space-y-0.5">
              {toolsNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={handleNavClick}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-slate-750 dark:text-emerald-400 font-bold border-l-2 border-emerald-600 dark:border-emerald-400'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer: Authenticated User Profile */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-700/60">
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <img
                src={user?.avatarUrl || "https://github.com/github.png"}
                alt="Avatar"
                className="w-7 h-7 rounded-full object-cover shrink-0 border border-emerald-500/60"
              />
              <div className="truncate font-mono">
                <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
                  @{user?.username || 'developer'}
                </span>
                <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                  Verified Session
                </span>
              </div>
            </div>

            <button
              onClick={handleLogoutClick}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

