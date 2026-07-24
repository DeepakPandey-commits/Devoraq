import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, ShieldCheck, Lock, Github, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

import BrandLogo from '../components/ui/BrandLogo';

export default function LoginPage() {
  const { loginWithGithub } = useUser();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [handleInput, setHandleInput] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleGitHubAuth = async (e) => {
    e.preventDefault();
    const handle = handleInput.trim();
    if (!handle) {
      addToast('Please enter your GitHub handle to proceed.', 'error');
      return;
    }

    setIsAuthenticating(true);
    try {
      await loginWithGithub(handle);
      navigate('/onboarding');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-dev-grid text-slate-100 flex flex-col justify-between p-6 relative overflow-hidden font-sans">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between z-10">
        <Link to="/" className="cursor-pointer hover:opacity-90 transition-opacity" title="Devoraq Home" aria-label="Devoraq Home">
          <BrandLogo size="md" showTagline={false} />
        </Link>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
          <ShieldCheck className="w-4 h-4" />
          <span>Private & Encrypted</span>
        </div>
      </div>

      {/* Main Hero Login Card */}
      <div className="max-w-md w-full mx-auto my-auto z-10 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="p-8 rounded-2xl bg-slate-800 border border-slate-700/80 shadow-2xl space-y-6">
          {/* Header */}
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-[11px] font-mono font-bold text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Developer Intelligence Workspace</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight pt-1">
              Sign In to Devoraq
            </h1>
            <p className="text-xs text-slate-400 font-mono leading-relaxed">
              Authenticate with your GitHub account to access your private workspace.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleGitHubAuth} className="space-y-4 font-mono">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                GitHub Handle *
              </label>
              <div className="relative">
                <Github className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  placeholder="e.g. DeepakPandey-commits"
                  className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-700 bg-slate-950 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 group cursor-pointer"
            >
              {isAuthenticating ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Continue with GitHub</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center">
            <button
              onClick={() => {
                setHandleInput('demo');
                loginWithGithub('demo').then(() => navigate('/overview'));
              }}
              className="text-xs font-mono text-slate-500 hover:text-emerald-400 transition-colors underline"
            >
              Or Launch Isolated Demo Mode
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="max-w-6xl w-full mx-auto text-center font-mono text-[11px] text-slate-500">
        Devoraq &bull; Private Developer Profile &bull; All data isolated per account
      </div>
    </div>
  );
}
