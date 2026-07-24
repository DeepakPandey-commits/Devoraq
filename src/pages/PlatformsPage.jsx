import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw,
  Clock,
  UserCheck,
  Power,
  Info,
  Edit3,
  Flame,
  CheckCircle2,
  Trophy,
  Layers,
  Upload,
} from 'lucide-react';
import Modal from '../components/ui/Modal';
import { SUPPORTED_PLATFORMS_LIST, getPlatformAdapter } from '../services/platformAdapters/platformRegistry';
import { usePlatforms } from '../context/PlatformContext';
import { useToast } from '../context/ToastContext';

export default function PlatformsPage() {
  const { platforms, syncingMap, connectPlatform, disconnectPlatform, syncPlatform, syncAllPlatforms, updateProfileSnapshot } = usePlatforms();
  const { addToast } = useToast();

  // Connect Modal state
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [usernameInput, setUsernameInput] = useState('');

  // Edit Profile Snapshot Modal state
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [snapshotPlatform, setSnapshotPlatform] = useState(null);
  const [snapshotForm, setSnapshotForm] = useState({
    solvedCount: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    currentStreak: 0,
    bestStreak: 0,
    ranking: '',
  });

  const openConnectModal = (platform) => {
    setSelectedPlatform(platform);
    setUsernameInput(platforms[platform.id]?.username || '');
    setConnectModalOpen(true);
  };

  const openSnapshotModal = (platform) => {
    setSnapshotPlatform(platform);
    const currData = platforms[platform.id] || {};
    setSnapshotForm({
      solvedCount: currData.solvedCount || 0,
      easySolved: currData.easySolved || 0,
      mediumSolved: currData.mediumSolved || 0,
      hardSolved: currData.hardSolved || 0,
      currentStreak: currData.currentStreak || 0,
      bestStreak: currData.bestStreak || 0,
      ranking: currData.ranking || '',
    });
    setSnapshotModalOpen(true);
  };

  const handleConnectSubmit = async (e) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;
    setConnectModalOpen(false);
    await connectPlatform(selectedPlatform.id, usernameInput.trim());
  };

  const handleSnapshotSubmit = (e) => {
    e.preventDefault();
    if (!snapshotPlatform) return;
    updateProfileSnapshot(snapshotPlatform.id, {
      solvedCount: parseInt(snapshotForm.solvedCount, 10) || 0,
      easySolved: parseInt(snapshotForm.easySolved, 10) || 0,
      mediumSolved: parseInt(snapshotForm.mediumSolved, 10) || 0,
      hardSolved: parseInt(snapshotForm.hardSolved, 10) || 0,
      currentStreak: parseInt(snapshotForm.currentStreak, 10) || 0,
      bestStreak: parseInt(snapshotForm.bestStreak, 10) || 0,
      ranking: snapshotForm.ranking || 'Connected',
    });
    setSnapshotModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            Connected Coding Platforms
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Aggregate verified profile statistics, streaks, and solved counts across platform profiles
          </p>
        </div>

        <button
          onClick={syncAllPlatforms}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-2 shadow-2xs shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync All Connected</span>
        </button>
      </div>

      {/* Honest Provenance Info Banner */}
      <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 text-xs font-mono">
        <details className="group">
          <summary className="flex items-start gap-3 cursor-pointer list-none focus:outline-hidden">
            <Info className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold inline-flex items-center gap-1.5">
                How your progress is calculated
                <span className="text-[10px] text-slate-400 group-open:hidden">(Click to learn more)</span>
                <span className="text-[10px] text-slate-400 hidden group-open:inline">(Show less)</span>
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Platform totals show the number of problems reported by your connected coding profiles. Indexed problems are problems Devoraq can individually identify and use for roadmap progress and cross-platform duplicate detection. These numbers may differ.
              </p>
            </div>
          </summary>
          <div className="mt-3 pl-7 pt-2.5 border-t border-slate-200 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-400 space-y-1.5 leading-relaxed">
            <p>
              • <strong>Platform Reported Solved:</strong> Statistics entered manually or fetched from live APIs represent your overall platform metrics.
            </p>
            <p>
              • <strong>Indexed DSA Problems:</strong> Unique problems logged directly in Devoraq that match canonical roadmaps (like NeetCode 150) or custom lists.
            </p>
            <p>
              • <strong>Deduplication Engine:</strong> If you solved the same problem on multiple platforms, Devoraq counts it as one unique indexed problem to preserve statistics.
            </p>
          </div>
        </details>
      </div>

      {/* Platform Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUPPORTED_PLATFORMS_LIST.map((platform) => {
          const pState = platforms[platform.id] || { username: '', status: 'Not Connected', solvedCount: 0 };
          const adapter = getPlatformAdapter(platform.id);
          const caps = adapter?.capabilities || { syncLabel: 'Manual Tracking' };
          const isSyncing = syncingMap[platform.id];
          const isConnected = (pState.status === 'Connected' || pState.status === 'Sync Error') && !!pState.username;
          const provenance = pState.provenance || {};

          // Explicit capability status tag
          let capTagText = 'NOT CONNECTED';
          let capTagStyle = 'bg-slate-100 text-slate-500 dark:bg-slate-750 dark:text-slate-400 border-slate-200 dark:border-slate-700';

          if (isConnected) {
            if (pState.status === 'Sync Error') {
              capTagText = 'SYNC ERROR';
              capTagStyle = 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-800';
            } else if (caps.supportsProfileSync) {
              capTagText = 'AUTO SYNC';
              capTagStyle = 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30';
            } else if (provenance.sourceType === 'API Verified') {
              capTagText = 'API VERIFIED';
              capTagStyle = 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200 dark:border-teal-800';
            } else {
              capTagText = 'MANUAL / IMPORT';
              capTagStyle = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800';
            }
          }

          return (
            <div
              key={platform.id}
              className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header Name & Capability Status */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: platform.color }}
                    />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white font-mono">
                      {platform.name}
                    </h3>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${capTagStyle}`}>
                    {capTagText}
                  </span>
                </div>

                {/* Profile Stats */}
                <div className="space-y-1.5 py-3 font-mono text-xs">
                  <div className="text-slate-500 dark:text-slate-400 flex items-center justify-between">
                    <span>Identifier:</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {pState.username ? `@${pState.username}` : 'Not connected'}
                    </span>
                  </div>

                  <div className="text-slate-500 dark:text-slate-400 flex items-center justify-between">
                    <span>Reported Solved:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      {!pState.username ? '—' : pState.solvedCount !== undefined && pState.solvedCount !== null ? pState.solvedCount : '—'}
                    </span>
                  </div>

                  {pState.easySolved !== undefined && pState.solvedCount > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-3 gap-1 text-[10px] text-center font-mono">
                      <div className="bg-emerald-50 dark:bg-emerald-950/40 p-1 rounded">
                        <span className="block text-emerald-600 dark:text-emerald-400 font-bold">{pState.easySolved}</span>
                        <span className="text-slate-400">Easy</span>
                      </div>
                      <div className="bg-amber-50 dark:bg-amber-950/40 p-1 rounded">
                        <span className="block text-amber-600 dark:text-amber-400 font-bold">{pState.mediumSolved}</span>
                        <span className="text-slate-400">Med</span>
                      </div>
                      <div className="bg-rose-50 dark:bg-rose-950/40 p-1 rounded">
                        <span className="block text-rose-600 dark:text-rose-400 font-bold">{pState.hardSolved}</span>
                        <span className="text-slate-400">Hard</span>
                      </div>
                    </div>
                  )}

                  {pState.currentStreak > 0 && (
                    <div className="text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-500" />
                        Current Streak:
                      </span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {pState.currentStreak} Days
                      </span>
                    </div>
                  )}

                  {pState.bestStreak > 0 && (
                    <div className="text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-purple-400" />
                        Best Streak:
                      </span>
                      <span className="font-bold text-purple-600 dark:text-purple-400">
                        {pState.bestStreak} Days
                      </span>
                    </div>
                  )}

                  {pState.ranking && pState.ranking !== 'Unrated' && (
                    <div className="text-slate-500 dark:text-slate-400 flex items-center justify-between text-[11px]">
                      <span>Rank/Percentile:</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {pState.ranking}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2">
                {isConnected ? (
                  <>
                    <button
                      onClick={() => openSnapshotModal(platform)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1"
                      title="Edit Verified Profile Snapshot"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit Stats</span>
                    </button>
                    {caps.supportsProfileSync ? (
                      <button
                        onClick={() => syncPlatform(platform.id)}
                        disabled={isSyncing}
                        className="flex-1 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1"
                      >
                        <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                        <span>Sync</span>
                      </button>
                    ) : (
                      <Link
                        to="/dsa"
                        className="flex-1 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1 text-center"
                        title="Bulk Import or Reconcile Roadmap Progress"
                      >
                        <Upload className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Import / Reconcile</span>
                      </Link>
                    )}
                    <button
                      onClick={() => disconnectPlatform(platform.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Disconnect Profile"
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => openConnectModal(platform)}
                    className="w-full py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Connect Profile</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal 1: Connect Profile */}
      <Modal
        isOpen={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        title={`Connect ${selectedPlatform?.name} Profile`}
      >
        <form onSubmit={handleConnectSubmit} className="space-y-4 font-mono">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Enter {selectedPlatform?.name} Username / Handle
            </label>
            <input
              type="text"
              required
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="e.g. alexdev, tourist"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              autoFocus
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setConnectModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Connect & Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Edit Verified Profile Snapshot */}
      <Modal
        isOpen={snapshotModalOpen}
        onClose={() => setSnapshotModalOpen(false)}
        title={`Edit ${snapshotPlatform?.name} Profile Snapshot`}
      >
        <form onSubmit={handleSnapshotSubmit} className="space-y-4 font-mono">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Total Solved Reported by Platform Profile
            </label>
            <input
              type="number"
              required
              value={snapshotForm.solvedCount}
              onChange={(e) => setSnapshotForm({ ...snapshotForm, solvedCount: e.target.value })}
              placeholder="e.g. 126"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Easy Solved
              </label>
              <input
                type="number"
                value={snapshotForm.easySolved}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, easySolved: e.target.value })}
                placeholder="e.g. 93"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Medium Solved
              </label>
              <input
                type="number"
                value={snapshotForm.mediumSolved}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, mediumSolved: e.target.value })}
                placeholder="e.g. 31"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Hard Solved
              </label>
              <input
                type="number"
                value={snapshotForm.hardSolved}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, hardSolved: e.target.value })}
                placeholder="e.g. 5"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Streak (Days)
              </label>
              <input
                type="number"
                value={snapshotForm.currentStreak}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, currentStreak: e.target.value })}
                placeholder="e.g. 137"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Best Streak (Days)
              </label>
              <input
                type="number"
                value={snapshotForm.bestStreak}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, bestStreak: e.target.value })}
                placeholder="e.g. 137"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ranking / Percentile (Optional)
            </label>
            <input
              type="text"
              value={snapshotForm.ranking}
              onChange={(e) => setSnapshotForm({ ...snapshotForm, ranking: e.target.value })}
              placeholder="e.g. Top 2.1%"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 leading-snug">
            This will update the verified platform snapshot metrics for {snapshotPlatform?.name}. Devoraq will present these profile statistics separately from indexed deduplicated problems.
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSnapshotModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Save Profile Snapshot
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
