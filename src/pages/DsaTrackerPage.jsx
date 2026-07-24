import React, { useState } from 'react';
import {
  Code2,
  Plus,
  Flame,
  Search,
  ExternalLink,
  Edit2,
  Trash2,
  Sparkles,
  HelpCircle,
  Upload,
  CheckSquare,
  Square,
  FileText,
  Info,
  Trophy,
  CheckCircle2,
  Circle,
  Layers,
  ListFilter,
  Check,
  RotateCcw,
  BookOpen,
  FolderPlus,
  Calendar,
  Activity as ActivityIcon,
  BarChart2,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import ChartCard from '../components/ui/ChartCard';
import Modal from '../components/ui/Modal';
import { useDsa } from '../context/DsaContext';
import { usePlatforms } from '../context/PlatformContext';
import { useToast } from '../context/ToastContext';
import { getPlatformAdapter } from '../services/platformAdapters/platformRegistry';
import { getDerivedDsaStats } from '../services/dsaStatsService';
import {
  NEETCODE_150_PROBLEMS,
  NEETCODE_ROADMAP_CATEGORIES,
  parsePastedProblemsList,
} from '../services/neetcodeRoadmap';

const PLATFORMS = ['LeetCode', 'NeetCode', 'Codeforces', 'CodeChef', 'HackerRank', 'GeeksforGeeks', 'AtCoder', 'Local / IDE', 'Custom'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const TOPICS = NEETCODE_ROADMAP_CATEGORIES;

const DIFFICULTY_COLORS = {
  Easy: 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80',
  Medium: 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/80',
  Hard: 'text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/80',
};

export default function DsaTrackerPage({ isLogModalOpen, setIsLogModalOpen }) {
  const {
    problems,
    roadmapProgress,
    activeRoadmapIds,
    customRoadmaps,
    toggleRoadmapActive,
    addCustomRoadmap,
    deleteCustomRoadmap,
    updateRoadmapProblemProgress,
    bulkUpdateCategoryProgress,
    importRoadmapProgress,
    addProblem,
    editProblem,
    deleteProblem,
    currentStreak,
    longestStreak,
    totalXp,
    levelInfo,
    badges,
    neetcodeStats,
  } = useDsa();

  const { platforms, syncPlatform, connectPlatform, updateProfileSnapshot } = usePlatforms();
  const dsaStats = getDerivedDsaStats({ problems, platforms, streaks: { currentStreak, longestStreak } });
  const { addToast } = useToast();

  // Primary View Tab: overview, problems, roadmaps, platforms, activity
  const [activeTab, setActiveTab] = useState('overview');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');

  // Roadmaps View Sub-Tab
  const [selectedRoadmapTab, setSelectedRoadmapTab] = useState('neetcode150'); // neetcode150, blind75, or custom

  // Custom Roadmap Creator Modal State
  const [customRoadmapModalOpen, setCustomRoadmapModalOpen] = useState(false);
  const [customRoadmapForm, setCustomRoadmapForm] = useState({
    title: '',
    description: '',
    category: 'General Prep',
  });

  // Category Editor Modal State
  const [selectedCategoryModal, setSelectedCategoryModal] = useState(null);
  const [categoryStatusMap, setCategoryStatusMap] = useState({});

  // Import Progress Modal State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importTab, setImportTab] = useState('checklist'); // checklist, paste, json
  const [pastedText, setPastedText] = useState('');
  const [jsonInputText, setJsonInputText] = useState('');
  const [bulkChecklistState, setBulkChecklistState] = useState({});

  // Edit / Add Problem Modal state
  const [editingProblem, setEditingProblem] = useState(null);
  const [customPlatformText, setCustomPlatformText] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    platform: 'LeetCode',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    url: '',
  });

  // Snapshot Update Modal State (For Platforms tab)
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [snapshotTargetPlatform, setSnapshotTargetPlatform] = useState('neetcode');
  const [snapshotForm, setSnapshotForm] = useState({
    solvedCount: '',
    currentStreak: '',
    bestStreak: '',
    ranking: '',
  });

  // Calculate connected platforms list
  const connectedPlatformsList = Object.entries(platforms)
    .filter(([_, val]) => val.status === 'Connected' || val.username)
    .map(([key, val]) => ({ id: key, ...val }));

  // Difficulty counts for deduplicated problems
  const easyCount = problems.filter(p => p.difficulty === 'Easy').length;
  const mediumCount = problems.filter(p => p.difficulty === 'Medium').length;
  const hardCount = problems.filter(p => p.difficulty === 'Hard').length;

  // Filtered problems list for Problems Tab
  const filteredProblems = problems.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform = platformFilter === 'All' || p.platform === platformFilter;
    const matchesDifficulty = difficultyFilter === 'All' || p.difficulty === difficultyFilter;
    const matchesTopic = topicFilter === 'All' || p.topic === topicFilter;
    return matchesSearch && matchesPlatform && matchesDifficulty && matchesTopic;
  });

  // Handle Form Modal Open
  const handleOpenAddModal = () => {
    setEditingProblem(null);
    setFormData({
      name: '',
      platform: 'LeetCode',
      difficulty: 'Easy',
      topic: 'Arrays & Hashing',
      url: '',
    });
    setCustomPlatformText('');
    setIsLogModalOpen(true);
  };

  const handleOpenEditModal = (prob) => {
    setEditingProblem(prob);
    const isCustom = !PLATFORMS.slice(0, -1).includes(prob.platform);
    setFormData({
      name: prob.name,
      platform: isCustom ? 'Custom' : prob.platform,
      difficulty: prob.difficulty,
      topic: prob.topic,
      url: prob.url || '',
    });
    if (isCustom) setCustomPlatformText(prob.platform);
    setIsLogModalOpen(true);
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const finalPlatform = formData.platform === 'Custom' ? (customPlatformText.trim() || 'Custom') : formData.platform;
    const problemPayload = {
      name: formData.name.trim(),
      platform: finalPlatform,
      sourcePlatform: finalPlatform,
      canonicalPlatform: finalPlatform,
      difficulty: formData.difficulty,
      topic: formData.topic,
      url: formData.url.trim(),
      syncMethod: 'Manually Tracked',
    };

    if (editingProblem) {
      editProblem(editingProblem.id, problemPayload);
      addToast(`Updated "${formData.name.trim()}"`, 'success');
    } else {
      addProblem(problemPayload);
      addToast(`Logged "${formData.name.trim()}" on ${finalPlatform}`, 'success');
    }

    setIsLogModalOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete problem "${name}"?`)) {
      deleteProblem(id);
      addToast(`Deleted "${name}"`, 'info');
    }
  };

  // Create Custom Roadmap Submit
  const handleCreateCustomRoadmap = (e) => {
    e.preventDefault();
    if (!customRoadmapForm.title.trim()) return;
    addCustomRoadmap({
      title: customRoadmapForm.title.trim(),
      description: customRoadmapForm.description.trim() || 'Custom DSA prep collection',
      category: customRoadmapForm.category,
    });
    addToast(`Created custom roadmap "${customRoadmapForm.title.trim()}"`, 'success');
    setCustomRoadmapModalOpen(false);
    setCustomRoadmapForm({ title: '', description: '', category: 'General Prep' });
  };

  // Open Snapshot Update Modal
  const handleOpenSnapshotModal = (platformKey) => {
    const target = platforms[platformKey] || {};
    setSnapshotTargetPlatform(platformKey);
    setSnapshotForm({
      solvedCount: target.solvedCount || '',
      currentStreak: target.currentStreak || '',
      bestStreak: target.bestStreak || '',
      ranking: target.ranking || '',
    });
    setSnapshotModalOpen(true);
  };

  const handleSaveSnapshot = (e) => {
    e.preventDefault();
    updateProfileSnapshot(snapshotTargetPlatform, {
      solvedCount: parseInt(snapshotForm.solvedCount, 10) || 0,
      currentStreak: parseInt(snapshotForm.currentStreak, 10) || 0,
      bestStreak: parseInt(snapshotForm.bestStreak, 10) || 0,
      ranking: snapshotForm.ranking || 'Connected',
    });
    setSnapshotModalOpen(false);
  };

  // NeetCode Roadmap Category Modal Handler
  const handleOpenCategoryModal = (categoryName) => {
    setSelectedCategoryModal(categoryName);
    const categoryProbs = NEETCODE_150_PROBLEMS.filter(p => p.category === categoryName);
    const initialMap = {};
    categoryProbs.forEach(p => {
      const stored = roadmapProgress[p.id];
      initialMap[p.id] = stored ? stored.status : 'unsolved';
    });
    setCategoryStatusMap(initialMap);
  };

  const handleSaveCategoryProgress = () => {
    if (selectedCategoryModal) {
      bulkUpdateCategoryProgress(selectedCategoryModal, categoryStatusMap);
      addToast(`Updated progress for ${selectedCategoryModal}!`, 'success');
      setSelectedCategoryModal(null);
    }
  };

  // Bulk Import Handlers
  const handlePasteImportSubmit = () => {
    if (!pastedText.trim()) return;
    const { matched } = parsePastedProblemsList(pastedText);
    if (matched.length > 0) {
      importRoadmapProgress(matched, 'Pasted List Import');
      addToast(`Imported ${matched.length} matched roadmap problems!`, 'success');
      setPastedText('');
      setImportModalOpen(false);
    } else {
      addToast('No matching canonical problems found in pasted text', 'error');
    }
  };

  // Active Roadmap Stats Calculation
  const isNeetCodeActive = activeRoadmapIds.includes('neetcode150');
  const isBlind75Active = activeRoadmapIds.includes('blind75');

  const activeRoadmapPercentage = isNeetCodeActive
    ? neetcodeStats.neetcode150.percentage
    : isBlind75Active
    ? neetcodeStats.blind75.percentage
    : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200 font-sans">
      {/* 1. Platform-Neutral Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Code2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            DSA Progress Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Track problems across platforms and measure progress against the roadmaps you choose.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 font-mono shadow-2xs"
          >
            <Upload className="w-4 h-4 text-emerald-500" />
            <span>Bulk Import</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center gap-2 font-mono shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Log DSA Problem</span>
          </button>
        </div>
      </div>

      {/* 2. Top Summary Neutral Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total DSA Solved"
          value={dsaStats.reportedSolvedTotal}
          icon={Code2}
          subtitle="Reported by connected platforms"
          color="emerald"
        />

        <StatCard
          title={
            <div className="flex items-center gap-1 group relative">
              <span>Indexed Unique Problems</span>
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
              <div className="absolute left-0 top-full mt-1.5 w-60 p-2.5 bg-slate-900 text-slate-100 dark:bg-slate-800 rounded-lg shadow-xl border border-slate-700 text-[10px] font-normal leading-relaxed hidden group-hover:block z-50 animate-in fade-in">
                Problems whose exact identity is known to Devoraq for roadmap matching, category analysis, and cross-platform deduplication. This number may be lower than your platform-reported solved total.
              </div>
            </div>
          }
          value={dsaStats.indexedUniqueProblems}
          icon={Code2}
          subtitle="Deduplicated in Devoraq"
          color="purple"
        />

        <StatCard
          title="Current Streak"
          value={`${dsaStats.currentStreak} Days`}
          subtitle={`Longest: ${dsaStats.longestStreak} days`}
          icon={Flame}
          color="amber"
        />

        <StatCard
          title={
            <div className="flex items-center gap-1 group relative">
              <span>DSA Score</span>
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
              <div className="absolute left-0 top-full mt-1.5 w-60 p-2.5 bg-slate-900 text-slate-100 dark:bg-slate-800 rounded-lg shadow-xl border border-slate-700 text-[10px] font-normal leading-relaxed hidden group-hover:block z-50 animate-in fade-in">
                DSA Score weights solved problems by difficulty: Easy = 1 point, Medium = 2 points, Hard = 4 points.
              </div>
            </div>
          }
          value={dsaStats.dsaScore}
          icon={Trophy}
          subtitle="Difficulty-weighted Index"
          color="blue"
        />
      </div>

      {/* 3. Primary View Mode Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('problems')}
          className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'problems'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Problems ({problems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('roadmaps')}
          className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'roadmaps'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Roadmaps ({activeRoadmapIds.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('platforms')}
          className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'platforms'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Platforms</span>
        </button>

        <button
          onClick={() => setActiveTab('activity')}
          className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'activity'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ActivityIcon className="w-4 h-4" />
          <span>Activity</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: OVERVIEW TAB */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Difficulty & Topic Summary Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
                Difficulty Distribution
              </h3>
              <div className="space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                  <span>Easy</span>
                  <span className="font-bold">{dsaStats.easySolved} <span className="text-[10px] text-slate-400 font-normal">({easyCount} indexed)</span></span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                  <span>Medium</span>
                  <span className="font-bold">{dsaStats.mediumSolved} <span className="text-[10px] text-slate-400 font-normal">({mediumCount} indexed)</span></span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300">
                  <span>Hard</span>
                  <span className="font-bold">{dsaStats.hardSolved} <span className="text-[10px] text-slate-400 font-normal">({hardCount} indexed)</span></span>
                </div>
              </div>
            </div>

            {/* Active Roadmaps Summary */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-500" />
                  Active Roadmaps Summary
                </h3>
                <button
                  onClick={() => setActiveTab('roadmaps')}
                  className="text-xs font-mono text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Manage Roadmaps &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {isNeetCodeActive && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-900 dark:text-white">
                      <span>NeetCode 150</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{neetcodeStats.neetcode150.solved} / 150</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${neetcodeStats.neetcode150.percentage}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block">
                      {neetcodeStats.neetcode150.percentage}% Completed
                    </span>
                  </div>
                )}

                {isBlind75Active && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-900 dark:text-white">
                      <span>Blind 75</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{neetcodeStats.blind75.solved} / 75</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-teal-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${neetcodeStats.blind75.percentage}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block">
                      {neetcodeStats.blind75.percentage}% Completed
                    </span>
                  </div>
                )}

                {customRoadmaps.map(cr => (
                  <div key={cr.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-900 dark:text-white">
                      <span>{cr.title}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">Custom</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{cr.description}</p>
                  </div>
                ))}

                {activeRoadmapIds.length === 0 && (
                  <div className="col-span-2 p-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs font-mono text-slate-500">
                    No roadmaps currently active. Track problems platform-neutrally or activate a roadmap anytime!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Solved Activity Table */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 font-mono">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-500" />
                Recent Solved Problems ({problems.slice(0, 5).length})
              </h3>
              <button
                onClick={() => setActiveTab('problems')}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                View All Problems &rarr;
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {problems.slice(0, 5).map(p => (
                <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${DIFFICULTY_COLORS[p.difficulty]}`}>
                      {p.difficulty}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {p.platform}
                    </span>
                    <span>{p.dateSolved}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PROBLEMS TAB (Unified Deduplicated Problem History) */}
      {/* ========================================================================= */}
      {activeTab === 'problems' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search problem or topic..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                <option value="All">All Platforms</option>
                {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                <option value="All">All Difficulties</option>
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>

              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                <option value="All">All Topics</option>
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Deduplicated Problems Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden font-mono text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3.5">Problem Name</th>
                    <th className="p-3.5">Difficulty</th>
                    <th className="p-3.5">Topic</th>
                    <th className="p-3.5">Solved On</th>
                    <th className="p-3.5">Date Solved</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  {filteredProblems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-mono">
                        No problems match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredProblems.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                          {p.url ? (
                            <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 hover:underline flex items-center gap-1.5">
                              <span>{p.name}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400" />
                            </a>
                          ) : (
                            <span>{p.name}</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${DIFFICULTY_COLORS[p.difficulty]}`}>
                            {p.difficulty}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-500 dark:text-slate-400">{p.topic}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                            {p.platform}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-400">{p.dateSolved}</td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Edit Problem"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id, p.name)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
                              title="Delete Problem"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ROADMAPS TAB (Platform-Neutral Roadmap Hub) */}
      {/* ========================================================================= */}
      {activeTab === 'roadmaps' && (
        <div className="space-y-6 font-mono">
          {/* Roadmap Selector & Creation Bar */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-500" />
                Active Roadmaps Hub
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Toggle roadmaps or build custom preparation collections.
              </p>
            </div>

            <button
              onClick={() => setCustomRoadmapModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center gap-1.5 shadow-2xs"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create Custom Roadmap</span>
            </button>
          </div>

          {/* Roadmaps Selector Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* NeetCode 150 Card */}
            <div
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                isNeetCodeActive
                  ? 'bg-emerald-950/10 border-emerald-500/50 dark:bg-emerald-950/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">NeetCode 150</h4>
                  <button
                    onClick={() => toggleRoadmapActive('neetcode150')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      isNeetCodeActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {isNeetCodeActive ? '✓ Active' : '+ Activate'}
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  150 curated practice problems spanning 18 core data structure & algorithm topics.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>150 Problems</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{neetcodeStats.neetcode150.solved} / 150</span>
              </div>
            </div>

            {/* Blind 75 Card */}
            <div
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                isBlind75Active
                  ? 'bg-teal-950/10 border-teal-500/50 dark:bg-teal-950/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Blind 75</h4>
                  <button
                    onClick={() => toggleRoadmapActive('blind75')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      isBlind75Active ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {isBlind75Active ? '✓ Active' : '+ Activate'}
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  75 essential LeetCode problems covering high-frequency technical interview patterns.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>75 Problems</span>
                <span className="font-bold text-teal-600 dark:text-teal-400">{neetcodeStats.blind75.solved} / 75</span>
              </div>
            </div>

            {/* Custom Roadmaps List */}
            {customRoadmaps.map(cr => (
              <div key={cr.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{cr.title}</h4>
                    <button
                      onClick={() => deleteCustomRoadmap(cr.id)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete Custom Roadmap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{cr.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                  <span>Custom Collection</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold">Active</span>
                </div>
              </div>
            ))}
          </div>

          {/* Category Progress Cards (With Clear Language: "0/9 completed" instead of "9 Unknown") */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Roadmap Topic Breakdown
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {NEETCODE_ROADMAP_CATEGORIES.map(category => {
                const stat = neetcodeStats.categoryStats[category] || { solved: 0, total: 0, unknown: 0 };
                const pct = stat.total > 0 ? Math.round((stat.solved / stat.total) * 100) : 0;
                return (
                  <div
                    key={category}
                    onClick={() => handleOpenCategoryModal(category)}
                    className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 cursor-pointer transition-all space-y-3 shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-900 dark:text-white truncate">{category}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{stat.solved} / {stat.total}</span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{pct}% completed</span>
                      <span className="text-emerald-600 dark:text-emerald-400 hover:underline">Edit Progress &rarr;</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PLATFORMS TAB (Connected Platforms Grid & Sync Capabilities) */}
      {/* ========================================================================= */}
      {activeTab === 'platforms' && (
        <div className="space-y-6 font-mono">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              Connected Coding Platforms
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Devoraq aggregates coding history from multiple sources. Connect your handles or update statistics manually.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(platforms).map(([pKey, pVal]) => {
              const isConnected = pVal.status === 'Connected' || !!pVal.username;
              const adapter = getPlatformAdapter(pKey);
              const caps = adapter?.capabilities || { supportsProfileSync: false };

              // Determine dot marker class and label based on capability config
              let dotColorClass = 'bg-slate-400';
              let dotText = 'Not Connected';

              if (isConnected) {
                if (pVal.status === 'Sync Error') {
                  dotColorClass = 'bg-rose-500';
                  dotText = 'Sync Error';
                } else if (caps.supportsProfileSync) {
                  dotColorClass = 'bg-emerald-500';
                  dotText = 'Auto Sync';
                } else {
                  dotColorClass = 'bg-amber-500';
                  dotText = 'Manual / Import';
                }
              }

              return (
                <div
                  key={pKey}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                    isConnected
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs'
                      : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/60 dark:border-slate-800/60 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white uppercase">
                        {pKey}
                      </h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isConnected
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {isConnected ? 'Connected' : 'Not Connected'}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 font-mono">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isConnected ? `@${pVal.username}` : 'No handle connected'}
                      </span>
                      
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColorClass}`} />
                        {dotText}
                      </span>
                    </div>

                    {isConnected && (
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                          <span className="text-[10px] text-slate-400 block">Solved</span>
                          <span className="font-bold text-slate-900 dark:text-white">{pVal.solvedCount || 0}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                          <span className="text-[10px] text-slate-400 block">Streak</span>
                          <span className="font-bold text-amber-500">{pVal.currentStreak || 0}d</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    {isConnected ? (
                      <>
                        <button
                          onClick={() => handleOpenSnapshotModal(pKey)}
                          className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                        >
                          Update Stats
                        </button>
                        {getPlatformAdapter(pKey)?.capabilities?.supportsProfileSync ? (
                          <button
                            onClick={() => syncPlatform(pKey)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
                            title="Sync Platform"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setActiveTab('roadmaps')}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-colors"
                            title="Go to Roadmaps to Import/Reconcile progress"
                          >
                            <Upload className="w-3.5 h-3.5 text-emerald-500" />
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          const input = window.prompt(`Enter your ${pKey.toUpperCase()} username:`);
                          if (input) connectPlatform(pKey, input);
                        }}
                        className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-center transition-colors"
                      >
                        + Connect {pKey.toUpperCase()}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: ACTIVITY TAB (Heatmaps, Streaks & Achievements) */}
      {/* ========================================================================= */}
      {activeTab === 'activity' && (
        <div className="space-y-6 font-mono">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StatCard
              title="Current Active Streak"
              value={`${currentStreak} Days`}
              change="Continuous solving activity"
              icon={Flame}
              color="amber"
            />
            <StatCard
              title="Longest Streak Record"
              value={`${longestStreak} Days`}
              change="Best consecutive stretch"
              icon={Trophy}
              color="emerald"
            />
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              Level & Achievements ({badges.length} Unlocked)
            </h3>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">Level {levelInfo.level}</span>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{levelInfo.title}</h4>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{totalXp} XP</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {badges.map(b => (
                <div key={b.id} className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-slate-900 dark:text-white">{b.title}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* 1. Custom Roadmap Creator Modal */}
      <Modal
        isOpen={customRoadmapModalOpen}
        onClose={() => setCustomRoadmapModalOpen(false)}
        title="Create Custom Roadmap"
      >
        <form onSubmit={handleCreateCustomRoadmap} className="space-y-4 font-mono">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Roadmap Title *
            </label>
            <input
              type="text"
              required
              value={customRoadmapForm.title}
              onChange={(e) => setCustomRoadmapForm({ ...customRoadmapForm, title: e.target.value })}
              placeholder="e.g. Microsoft Interview Prep"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <input
              type="text"
              value={customRoadmapForm.description}
              onChange={(e) => setCustomRoadmapForm({ ...customRoadmapForm, description: e.target.value })}
              placeholder="e.g. Focused 30-day preparation for Microsoft SDE II"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCustomRoadmapModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              Create Roadmap
            </button>
          </div>
        </form>
      </Modal>

      {/* 2. Log / Edit DSA Problem Modal */}
      <Modal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={editingProblem ? 'Edit DSA Problem' : 'Log DSA Problem'}
      >
        <form onSubmit={handleSubmitForm} className="space-y-4 font-mono">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Problem Title *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Two Sum"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Platform
              </label>
              <select
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Difficulty
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Topic Category
            </label>
            <select
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Problem URL (Optional)
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://leetcode.com/problems/two-sum/"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsLogModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              {editingProblem ? 'Save Changes' : 'Log Problem'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 3. Snapshot Update Modal */}
      <Modal
        isOpen={snapshotModalOpen}
        onClose={() => setSnapshotModalOpen(false)}
        title={`Update ${snapshotTargetPlatform.toUpperCase()} Statistics`}
      >
        <form onSubmit={handleSaveSnapshot} className="space-y-4 font-mono">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Solved Count *
              </label>
              <input
                type="number"
                required
                value={snapshotForm.solvedCount}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, solvedCount: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Streak
              </label>
              <input
                type="number"
                value={snapshotForm.currentStreak}
                onChange={(e) => setSnapshotForm({ ...snapshotForm, currentStreak: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSnapshotModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white"
            >
              Save Snapshot
            </button>
          </div>
        </form>
      </Modal>

      {/* 4. Category Roadmap Editor Modal */}
      <Modal
        isOpen={!!selectedCategoryModal}
        onClose={() => setSelectedCategoryModal(null)}
        title={`Category Roadmap: ${selectedCategoryModal}`}
      >
        <div className="space-y-4 font-mono text-xs max-h-[60vh] overflow-y-auto pr-1">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80">
            <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">Bulk Category Reconciliation:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const updated = { ...categoryStatusMap };
                  NEETCODE_150_PROBLEMS.filter(p => p.category === selectedCategoryModal).forEach(p => {
                    updated[p.id] = 'solved';
                  });
                  setCategoryStatusMap(updated);
                }}
                className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px]"
              >
                ✓ Mark All Solved
              </button>
              <button
                type="button"
                onClick={() => {
                  const updated = { ...categoryStatusMap };
                  NEETCODE_150_PROBLEMS.filter(p => p.category === selectedCategoryModal).forEach(p => {
                    updated[p.id] = 'unsolved';
                  });
                  setCategoryStatusMap(updated);
                }}
                className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-700 dark:text-slate-300 font-bold text-[10px]"
              >
                ○ Mark All Unsolved
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {NEETCODE_150_PROBLEMS.filter(p => p.category === selectedCategoryModal).map(prob => {
              const currentStatus = categoryStatusMap[prob.id] || 'unsolved';
              return (
                <div key={prob.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-xs">{prob.title}</h5>
                    <span className="text-[10px] text-slate-400">LeetCode #{prob.leetcodeId}</span>
                  </div>
                  <select
                    value={currentStatus}
                    onChange={(e) => setCategoryStatusMap({ ...categoryStatusMap, [prob.id]: e.target.value })}
                    className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold"
                  >
                    <option value="solved">✓ Solved</option>
                    <option value="unsolved">○ Unsolved</option>
                  </select>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setSelectedCategoryModal(null)}
              className="px-3.5 py-2 rounded-lg text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveCategoryProgress}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold"
            >
              Save Progress
            </button>
          </div>
        </div>
      </Modal>

      {/* 5. Bulk Import Progress Modal */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Bulk Import Roadmap Progress"
      >
        <div className="space-y-4 font-mono text-xs">
          <div className="flex border-b border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setImportTab('paste')}
              className={`px-3 py-2 font-bold border-b-2 ${importTab === 'paste' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-slate-400'}`}
            >
              Paste Text / URLs
            </button>
          </div>

          <div>
            <p className="text-slate-500 dark:text-slate-400 mb-2">
              Paste problem titles or LeetCode URLs (one per line):
            </p>
            <textarea
              rows={6}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={`Two Sum\nhttps://leetcode.com/problems/valid-anagram/\nContainer With Most Water`}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setImportModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              onClick={handlePasteImportSubmit}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold"
            >
              Parse & Import
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
