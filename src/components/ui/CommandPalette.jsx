import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Github,
  Code2,
  Cpu,
  FolderGit2,
  Settings,
  PlusCircle,
  Sun,
  Moon,
  User,
  Layers,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function CommandPalette({ isOpen, onClose, onOpenLogModal, onOpenUserModal }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          window.dispatchEvent(new CustomEvent('open-command-palette'));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands = [
    { id: 'nav-overview', label: 'Go to Overview', path: '/overview', icon: LayoutDashboard, category: 'Navigation' },
    { id: 'nav-github', label: 'Open GitHub Analytics', path: '/github', icon: Github, category: 'Navigation' },
    { id: 'nav-platforms', label: 'Open Coding Platforms', path: '/platforms', icon: Layers, category: 'Navigation' },
    { id: 'nav-dsa', label: 'Open DSA Tracker', path: '/dsa', icon: Code2, category: 'Navigation' },
    { id: 'nav-codelab', label: 'Open AI Code Lab', path: '/code-lab', icon: Cpu, category: 'Navigation' },
    { id: 'nav-projects', label: 'Open Projects', path: '/projects', icon: FolderGit2, category: 'Navigation' },
    { id: 'nav-settings', label: 'Open Settings', path: '/settings', icon: Settings, category: 'Navigation' },
    {
      id: 'act-log',
      label: 'Log New DSA Problem',
      action: () => {
        onClose();
        if (onOpenLogModal) onOpenLogModal();
      },
      icon: PlusCircle,
      category: 'Actions'
    },
    {
      id: 'act-theme',
      label: `Toggle Theme (${theme === 'light' ? 'Dark' : 'Light'} Mode)`,
      action: () => {
        toggleTheme();
        onClose();
      },
      icon: theme === 'light' ? Moon : Sun,
      category: 'Preferences'
    },
    {
      id: 'act-user',
      label: 'Change GitHub Username',
      action: () => {
        onClose();
        if (onOpenUserModal) onOpenUserModal();
      },
      icon: User,
      category: 'Preferences'
    }
  ];

  const filteredCommands = commands.filter(cmd =>
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (cmd) => {
    if (cmd.path) {
      navigate(cmd.path);
      onClose();
    } else if (cmd.action) {
      cmd.action();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
      />

      {/* Palette Container */}
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Search Bar */}
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/60 flex items-center gap-3">
          <Search className="w-4 h-4 text-emerald-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search page..."
            autoFocus
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden font-mono"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-100 dark:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded text-slate-400 font-bold">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-72 overflow-y-auto p-2">
          {filteredCommands.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 font-mono">
              No matching commands found.
            </div>
          ) : (
            filteredCommands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={() => handleSelect(cmd)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
                    <span>{cmd.label}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase">
                    {cmd.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
