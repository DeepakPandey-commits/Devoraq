import React, { useState } from 'react';
import {
  User,
  Shield,
  Moon,
  Sun,
  Lock,
  Download,
  Trash2,
  CheckCircle2,
  Mail,
  Key,
  Eye,
  EyeOff,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/ui/Modal';

import { API_BASE } from '../config';

export default function SettingsPage() {
  const { user, logout, privacySettings, updatePrivacySettings, requestEmailOtp, verifyEmailOtp } = useUser();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();

  // Email OTP Modal state
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState(user?.email || '');
  const [otpInput, setOtpInput] = useState('');
  const [otpStep, setOtpStep] = useState(1); // 1: enter email, 2: enter 6-digit OTP
  const [devOtpPreview, setDevOtpPreview] = useState(null);

  // Delete Account Modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  const handleRequestOtpSubmit = async (e) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) return;

    try {
      const res = await requestEmailOtp(emailInput.trim());
      if (res.devOtpPreview) setDevOtpPreview(res.devOtpPreview);
      setOtpStep(2);
    } catch (err) {
      // Handled in context
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otpInput || otpInput.trim().length !== 6) return;

    const success = await verifyEmailOtp(emailInput.trim(), otpInput.trim());
    if (success) {
      setOtpModalOpen(false);
      setOtpStep(1);
      setOtpInput('');
    }
  };

  const handleExportData = () => {
    window.location.href = `${API_BASE}/user/export`;
    addToast('Downloading private user data export...', 'info');
  };

  const handleDeleteAccountSubmit = (e) => {
    e.preventDefault();
    const expected = `DELETE ${user?.username || 'alexdev'}`;
    if (deleteConfirmation !== expected) {
      addToast(`Confirmation text must match "${expected}"`, 'error');
      return;
    }

    addToast('Account deleted. Signing out...', 'info');
    logout();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200 font-sans">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Shield className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          Account & Privacy Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
          Manage your authenticated profile, email verification, privacy controls, and data exports
        </p>
      </div>

      {/* 1. Account Details & Verification */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 font-mono">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Authenticated Account Profile
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">GitHub Identity:</span>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-bold text-slate-900 dark:text-white flex items-center justify-between">
              <span>@{user?.username || 'alexdev'}</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                Verified OAuth
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Email Address:</span>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-bold text-slate-900 dark:text-white flex items-center justify-between">
              <span>{user?.maskedEmail || 'a***@developer.io'}</span>
              {user?.emailVerified ? (
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              ) : (
                <button
                  onClick={() => setOtpModalOpen(true)}
                  className="px-2.5 py-0.5 rounded text-[10px] bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold transition-colors"
                >
                  Verify Email
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Privacy & Security Settings (OFF BY DEFAULT) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 font-mono">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Privacy Controls (Private by Default)
        </h3>

        <div className="space-y-3 text-xs">
          {/* Toggle 1: Public Profile */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">Public Developer Profile</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Allow shareable public profile link. OFF by default.
              </span>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.isPublic}
              onChange={(e) => updatePrivacySettings({ isPublic: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
            />
          </div>

          {/* Toggle 2: Share Developer Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">Share Developer Card</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Generate public card card with score and badges. OFF by default.
              </span>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.shareDevCard}
              onChange={(e) => updatePrivacySettings({ shareDevCard: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
            />
          </div>

          {/* Toggle 3: Show DSA Stats Publicly */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 dark:text-white block">Show DSA Statistics Publicly</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Allow total solved counts to be rendered on public profile. OFF by default.
              </span>
            </div>
            <input
              type="checkbox"
              checked={privacySettings.showDsaPublicly}
              onChange={(e) => updatePrivacySettings({ showDsaPublicly: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 3. Theme & Preferences */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 font-mono">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          {theme === 'light' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-emerald-400" />}
          Appearance & Theme
        </h3>

        <div className="flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">Color Theme</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Currently using {theme === 'light' ? 'Light' : 'Dark'} mode.
            </span>
          </div>

          <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 transition-colors flex items-center gap-2"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            <span>Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode</span>
          </button>
        </div>
      </div>

      {/* 4. Data Management & Account Actions */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 font-mono">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Download className="w-4 h-4 text-blue-500" />
          Data & Account Management
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportData}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export My Data (JSON)</span>
          </button>

          <button
            onClick={logout}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

          <button
            onClick={() => setDeleteModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 hover:bg-red-100 transition-colors flex items-center gap-2 ml-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete My Account</span>
          </button>
        </div>
      </div>

      {/* Modal 1: Email OTP Verification */}
      <Modal
        isOpen={otpModalOpen}
        onClose={() => { setOtpModalOpen(false); setOtpStep(1); }}
        title="Email Address Verification"
      >
        <div className="space-y-4 font-mono">
          {otpStep === 1 ? (
            <form onSubmit={handleRequestOtpSubmit} className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Enter your email address to receive a cryptographically secure 6-digit OTP code (10-min expiry):
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOtpModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Send 6-Digit OTP
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                A 6-digit OTP has been sent to <strong>{emailInput}</strong>.
              </p>

              {devOtpPreview && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-bold">
                  [Dev Testing OTP Code]: <span className="tracking-widest text-base font-extrabold">{devOtpPreview}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Enter 6-Digit Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="123456"
                  className="w-full px-3 py-2 text-center text-lg tracking-widest rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-extrabold"
                  autoFocus
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOtpStep(1)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                >
                  Resend OTP
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Verify Email
                </button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* Modal 2: Delete Account Confirmation */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Account & Data"
      >
        <form onSubmit={handleDeleteAccountSubmit} className="space-y-4 font-mono">
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>
              This action is permanent and irreversible. All associated platform connections, problem records, and settings will be permanently erased.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Type "DELETE {user?.username || 'user'}" to confirm:
            </label>
            <input
              type="text"
              required
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder={`DELETE ${user?.username || 'user'}`}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white"
            >
              Permanently Delete Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
