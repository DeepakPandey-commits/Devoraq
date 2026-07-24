import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import CommandPalette from '../ui/CommandPalette';
import DevCardModal from '../ui/DevCardModal';
import Modal from '../ui/Modal';
import { useUser } from '../../context/UserContext';
import { useToast } from '../../context/ToastContext';
import { AlertTriangle, Database } from 'lucide-react';

export default function AppLayout({ onOpenLogModal }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [devCardOpen, setDevCardOpen] = useState(false);

  // Username change modal state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUsernameInput, setNewUsernameInput] = useState('');
  const { username, loadUserData, hasLegacyData, handleMigrateLegacyData } = useUser();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Listen for global command palette custom event
  useEffect(() => {
    const handleCustomOpen = () => setCommandPaletteOpen(true);
    window.addEventListener('open-command-palette', handleCustomOpen);
    return () => window.removeEventListener('open-command-palette', handleCustomOpen);
  }, []);

  const handleUpdateUsernameSubmit = async (e) => {
    e.preventDefault();
    if (!newUsernameInput.trim()) return;
    try {
      await loadUserData(newUsernameInput.trim());
      addToast(`Switched to GitHub profile @${newUsernameInput.trim()}`, 'success');
      setUserModalOpen(false);
      setNewUsernameInput('');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenLogModal={onOpenLogModal}
      />

      {/* Main Layout Area */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenShareModal={() => setDevCardOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Unassigned Legacy Data Migration Banner */}
          {hasLegacyData && (
            <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-amber-500 shrink-0" />
                <span>
                  Unassigned legacy Devoraq data found on this browser. Import into <strong>@{username}</strong>'s private account?
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleMigrateLegacyData}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold transition-colors shadow-2xs"
                >
                  Import Data
                </button>
              </div>
            </div>
          )}

          <Outlet />
        </main>
      </div>

      {/* Global Modals */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenLogModal={onOpenLogModal}
        onOpenUserModal={() => setUserModalOpen(true)}
      />

      <DevCardModal
        isOpen={devCardOpen}
        onClose={() => setDevCardOpen(false)}
      />

      {/* Quick Change Username Modal */}
      <Modal
        isOpen={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title="Change GitHub Username"
      >
        <form onSubmit={handleUpdateUsernameSubmit} className="space-y-4 font-mono">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Enter GitHub Username
            </label>
            <input
              type="text"
              value={newUsernameInput}
              onChange={(e) => setNewUsernameInput(e.target.value)}
              placeholder="e.g. torvalds, gaearon, or demo"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono"
              autoFocus
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              Fetch Profile
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
