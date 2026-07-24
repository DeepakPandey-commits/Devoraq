import React from 'react';
import { Copy, Check, Activity, Trophy, Code2, FolderGit2, Star } from 'lucide-react';
import Modal from './Modal';
import { useUser } from '../../context/UserContext';
import { useDsa } from '../../context/DsaContext';
import { usePlatforms } from '../../context/PlatformContext';
import { useToast } from '../../context/ToastContext';
import { getDerivedDsaStats } from '../../services/dsaStatsService';

export default function DevCardModal({ isOpen, onClose }) {
  const { githubData, username, getDevPulseScore } = useUser();
  const { problems, levelInfo } = useDsa();
  const { platforms } = usePlatforms();
  const { addToast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const profile = githubData?.profile || {};
  const score = getDevPulseScore({ problems });
  const dsaStats = getDerivedDsaStats({ problems, platforms });

  const totalRepos = profile.public_repos || githubData?.repos?.length || 0;
  const topLangs = Object.keys(githubData?.languages || {}).slice(0, 3).join(', ') || 'JavaScript, Python';

  const summaryMarkdown = `⚡ **Devoraq Developer Profile — @${profile.login || username}**
------------------------------------------------
🏆 Devoraq Score: ${score}/100
🏆 DSA Score: ${dsaStats.dsaScore} Points
🎖️ Level ${levelInfo.level}: ${levelInfo.title}
📦 Public Repos: ${totalRepos}
🧩 DSA Problems Solved: ${dsaStats.reportedSolvedTotal} (Easy: ${dsaStats.easySolved}, Medium: ${dsaStats.mediumSolved}, Hard: ${dsaStats.hardSolved})
💻 Top Languages: ${topLangs}
------------------------------------------------
Generated via Devoraq — Developer Intelligence Workspace`;

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryMarkdown);
    setCopied(true);
    addToast('Developer summary copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Developer Summary Card" maxWidth="max-w-md">
      <div className="space-y-4">
        {/* Visual Share Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white border border-slate-700 shadow-xl relative overflow-hidden">
          {/* Subtle Accent Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Card Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/80">
            <div className="flex items-center gap-3">
              <img
                src={profile.avatar_url || 'https://github.com/github.png'}
                alt={profile.name || username}
                className="w-12 h-12 rounded-full border-2 border-emerald-500 object-cover"
              />
              <div>
                <h4 className="font-bold text-base text-white leading-tight">
                  {profile.name || profile.login || username}
                </h4>
                <p className="text-xs font-mono text-emerald-400">@{profile.login || username}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-300">
              <Activity className="w-3.5 h-3.5" />
              <span className="text-xs font-mono font-bold">{score} Score</span>
            </div>
          </div>

          {/* Card Stats Grid */}
          <div className="grid grid-cols-2 gap-3 py-4 text-xs font-medium">
            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Level</span>
              </div>
              <p className="font-bold font-mono text-sm text-slate-100">
                Lvl {levelInfo.level} — {levelInfo.title}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Total DSA Solved</span>
              </div>
              <p className="font-bold font-mono text-sm text-slate-100">{dsaStats.reportedSolvedTotal} Problems</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
                <span>Repositories</span>
              </div>
              <p className="font-bold font-mono text-sm text-slate-100">{totalRepos} Public</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                <Star className="w-3.5 h-3.5 text-purple-400" />
                <span>DSA Score</span>
              </div>
              <p className="font-bold font-mono text-sm text-purple-400">{dsaStats.dsaScore} Points</p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-700/60 font-mono">
            <span>Devoraq Intelligence Workspace</span>
            <span>devoraq.app</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={handleCopy}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-2xs"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Summary!' : 'Copy Summary'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
