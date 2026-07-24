import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Layers, DownloadCloud, ArrowRight, Shield, Activity, Sparkles } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import { SUPPORTED_PLATFORMS_LIST } from '../services/platformAdapters/platformRegistry';

export default function OnboardingPage() {
  const { user } = useUser();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [step, setStep] = useState(1);
  const [importedLocal, setImportedLocal] = useState(false);

  const handleImportLocalData = () => {
    setImportedLocal(true);
    addToast('Successfully attached existing browser data to authenticated account!', 'success');
  };

  const handleFinishOnboarding = () => {
    addToast('Onboarding complete! Welcome to Devoraq.', 'success');
    navigate('/overview');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 relative overflow-hidden font-sans">
      <div className="max-w-2xl w-full mx-auto my-auto z-10 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between font-mono text-xs text-slate-400 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-white">Devoraq Setup</span>
          </div>
          <span>Step {step} of 4</span>
        </div>

        {/* Step 1: GitHub Connected */}
        {step === 1 && (
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 text-emerald-400 flex items-center justify-center border border-emerald-800/80">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white">GitHub Account Connected</h2>
              <p className="text-xs font-mono text-slate-400">
                Authenticated as <strong className="text-emerald-400">@{user?.username || 'developer'}</strong>. Your workspace environment is isolated and private by default.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>Account ID:</span>
                <span className="text-white font-bold">{user?.id}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Primary Email:</span>
                <span className="text-white font-bold">{user?.maskedEmail || 'a***@developer.io'}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Privacy Mode:</span>
                <span className="text-emerald-400 font-bold">Private & Confidential</span>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3 rounded-xl font-mono font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all flex items-center justify-center gap-2"
            >
              <span>Next: Connect Coding Platforms</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Connect Platforms & Capabilities */}
        {step === 2 && (
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 font-mono text-xs">
            <div className="space-y-1 font-mono">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-400" />
                Supported Coding Platforms
              </h2>
              <p className="text-slate-400 text-xs">
                Devoraq supports multi-platform aggregation. Connect profiles or import stats.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              {SUPPORTED_PLATFORMS_LIST.map(p => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <span className="font-bold text-white">{p.name}</span>
                  <span className="text-[10px] text-emerald-400">{p.status === 'supported' ? 'Supported' : 'Manual'}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 font-mono">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-400 text-xs hover:bg-slate-800"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
              >
                <span>Next: Data Privacy</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Privacy & Security Settings */}
        {step === 3 && (
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 font-mono text-xs">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                Data Privacy Defaults
              </h2>
              <p className="text-slate-400 text-xs">
                Your profile, platform credentials, and coding history are completely private by default.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span>Public Developer Profile:</span>
                <span className="text-rose-400 font-bold">OFF (Disabled)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Shareable Dev Card:</span>
                <span className="text-rose-400 font-bold">OFF (Disabled)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Account Scoping:</span>
                <span className="text-emerald-400 font-bold">Strict User-Isolated</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-400 hover:bg-slate-800"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center gap-1.5"
              >
                <span>Next: Confirm Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Finish */}
        {step === 4 && (
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 font-mono text-xs text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950/80 text-emerald-400 flex items-center justify-center border border-emerald-800/80 mx-auto">
              <Sparkles className="w-8 h-8 text-emerald-400" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white">Your Devoraq Environment is Ready!</h2>
              <p className="text-slate-400 text-xs">
                Welcome, <strong className="text-emerald-400">@{user?.username || 'developer'}</strong>. Start tracking your DSA problems and platform statistics.
              </p>
            </div>

            <button
              onClick={handleFinishOnboarding}
              className="w-full py-3 rounded-xl font-mono font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-xs cursor-pointer uppercase tracking-wider"
            >
              Go to My Dashboard &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
