import React, { useState } from 'react';
import {
  Cpu,
  Play,
  RotateCcw,
  Copy,
  Check,
  FileCode2,
  Sparkles,
  AlertTriangle,
  Zap,
  BookOpen,
  Info,
  CheckCircle2,
  BrainCircuit,
  Lightbulb,
  Code,
} from 'lucide-react';
import {
  SUPPORTED_LANGUAGES,
  SAMPLE_SNIPPETS,
  analyzeCodeSnippet,
} from '../services/codeAnalyzer';
import { useToast } from '../context/ToastContext';

export default function AiCodeLabPage() {
  const [selectedLang, setSelectedLang] = useState('javascript');
  const [code, setCode] = useState(SAMPLE_SNIPPETS.javascript);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [activeTab, setActiveTab] = useState('complexity'); // complexity, explanation, bugs, optimizations, quality, improved
  const [beginnerMode, setBeginnerMode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedImproved, setCopiedImproved] = useState(false);
  const { addToast } = useToast();

  const handleLoadSample = () => {
    const langToLoad = selectedLang === 'auto' ? 'javascript' : selectedLang;
    const snippet = SAMPLE_SNIPPETS[langToLoad] || SAMPLE_SNIPPETS.javascript;
    setCode(snippet);
    addToast(`Loaded ${langToLoad.toUpperCase()} sample code`, 'info');
  };

  const handleClear = () => {
    setCode('');
    setAnalysis(null);
  };

  const handleCopyInputCode = () => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    addToast('Input code copied to clipboard', 'success');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyImprovedCode = () => {
    if (!analysis?.improvedCode) return;
    navigator.clipboard.writeText(analysis.improvedCode);
    setCopiedImproved(true);
    addToast('Improved code copied to clipboard', 'success');
    setTimeout(() => setCopiedImproved(false), 2000);
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      addToast('Please enter or paste code before analyzing.', 'warning');
      return;
    }
    setAnalyzing(true);
    try {
      const result = await analyzeCodeSnippet(code, selectedLang);
      setAnalysis(result);
      addToast('Code analysis completed successfully!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Cpu className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            AI Code Workbench
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Multi-Language Big-O complexity analysis, bug detection, and same-language code refactoring
          </p>
        </div>

        {/* Mode & Security Indicator */}
        <div className="flex items-center gap-2 font-mono">
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            Secure Developer Workspace
          </span>
        </div>
      </div>

      {/* Editor & Workbench Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Code Editor Workbench (Col 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono">
                  Language:
                </label>
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {SUPPORTED_LANGUAGES.map(l => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleLoadSample}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                  title="Load example snippet"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Sample</span>
                </button>
                <button
                  onClick={handleCopyInputCode}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy</span>
                </button>
                <button
                  onClick={handleClear}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Code Input Area */}
            <div className="relative rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100 overflow-hidden font-mono text-xs leading-relaxed">
              <div className="flex">
                {/* Line Numbers */}
                <div className="select-none py-3 px-2 text-right bg-slate-900 text-slate-500 w-10 shrink-0 space-y-1 border-r border-slate-800">
                  {code.split('\n').map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>

                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste your code snippet here (Java, Python, C++, JS, Rust, Go, etc.)..."
                  rows={16}
                  className="w-full py-3 px-3 bg-transparent text-slate-100 focus:outline-hidden resize-none font-mono leading-relaxed selection:bg-emerald-600"
                  spellCheck="false"
                />
              </div>
            </div>

            {/* Analyze Action Button */}
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 uppercase tracking-wider disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <BrainCircuit className="w-4 h-4 animate-spin" />
                  <span>Analyzing AST & Complexity...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Analyze Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Analysis Results Workbench (Col 5) */}
        <div className="lg:col-span-5 space-y-4">
          {!analysis ? (
            <div className="h-full min-h-[420px] p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mb-3">
                <BrainCircuit className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Multi-Language Analyzer Ready
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                Select your language, paste a snippet, and click "Analyze Code" to generate Big-O analysis, bug checks, quality ratings, and same-language refactoring.
              </p>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
              {/* Beginner Mode & Score Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                    Quality: {analysis.quality?.overallScore || 85}/100
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                    {analysis.language}
                  </span>
                </div>

                {/* Beginner Mode Toggle */}
                <button
                  onClick={() => setBeginnerMode(!beginnerMode)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    beginnerMode
                      ? 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-300 border border-purple-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Beginner Mode</span>
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-1 pb-1 text-xs font-semibold font-mono">
                {[
                  { id: 'complexity', label: 'Big-O' },
                  { id: 'explanation', label: 'Logic' },
                  { id: 'bugs', label: `Bugs (${analysis.bugs?.length || 0})` },
                  { id: 'optimizations', label: 'Optimizations' },
                  { id: 'improved', label: 'Improved Code' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-t-lg transition-colors shrink-0 ${
                      activeTab === tab.id
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Beginner Mode View */}
              {beginnerMode ? (
                <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 space-y-3 text-xs leading-relaxed text-purple-950 dark:text-purple-200">
                  <div className="flex items-center gap-2 font-bold text-purple-800 dark:text-purple-300">
                    <Lightbulb className="w-4 h-4" />
                    <span>Explain Like I'm a Beginner</span>
                  </div>
                  <p><strong>Variables:</strong> {analysis.beginnerExplanation?.variables}</p>
                  <p><strong>Loops:</strong> {analysis.beginnerExplanation?.loops}</p>
                  <p><strong>Data Structures:</strong> {analysis.beginnerExplanation?.dataStructures}</p>
                  <p><strong>Complexity:</strong> {analysis.beginnerExplanation?.whyComplexity}</p>
                </div>
              ) : (
                /* Tab Content Panels */
                <div className="space-y-3 text-xs leading-relaxed">
                  {/* Tab 1: Big-O Complexity */}
                  {activeTab === 'complexity' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                          <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold uppercase">
                            Time Complexity
                          </span>
                          <p className="text-xl font-bold font-mono text-emerald-800 dark:text-emerald-200 mt-1">
                            {analysis.timeComplexity?.notation}
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800">
                          <span className="text-[10px] font-mono text-blue-700 dark:text-blue-400 font-semibold uppercase">
                            Space Complexity
                          </span>
                          <p className="text-xl font-bold font-mono text-blue-800 dark:text-blue-200 mt-1">
                            {analysis.spaceComplexity?.notation}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                        <p className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                          Time Complexity Breakdown:
                        </p>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          {analysis.timeComplexity?.reason}
                        </p>
                        <div className="flex gap-4 pt-1 font-mono text-[11px] text-slate-500">
                          <span>Best: {analysis.timeComplexity?.bestCase}</span>
                          <span>Worst: {analysis.timeComplexity?.worstCase}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                        <p className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                          Auxiliary Space Breakdown:
                        </p>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          {analysis.spaceComplexity?.reason}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Step-by-step logic */}
                  {activeTab === 'explanation' && (
                    <div className="space-y-2">
                      <p className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                        Step-by-Step Logic Flow:
                      </p>
                      {analysis.explanation?.map((step, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300">
                          {step}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tab 3: Bugs & Edge Cases */}
                  {activeTab === 'bugs' && (
                    <div className="space-y-2">
                      {analysis.bugs?.map((b, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-red-50/60 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold font-mono">
                            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                            <span>{b.type}</span>
                          </div>
                          <p className="text-xs text-red-800 dark:text-red-300">{b.description}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tab 4: Optimization Suggestions */}
                  {activeTab === 'optimizations' && (
                    <div className="space-y-2">
                      {analysis.optimizations?.map((opt, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                          <Zap className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tab 5: Improved Same-Language Code */}
                  {activeTab === 'improved' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                          Refactored Code ({analysis.language})
                        </span>
                        <button
                          onClick={handleCopyImprovedCode}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-1"
                        >
                          {copiedImproved ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedImproved ? 'Copied' : 'Copy Code'}</span>
                        </button>
                      </div>

                      <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
                        {analysis.improvedCode}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
