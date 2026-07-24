import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { UserProvider, useUser } from './context/UserContext';
import { DsaProvider, useDsa } from './context/DsaContext';
import { PlatformProvider } from './context/PlatformContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ui/ErrorBoundary';

import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import OverviewPage from './pages/OverviewPage';
import GithubAnalyticsPage from './pages/GithubAnalyticsPage';
import PlatformsPage from './pages/PlatformsPage';
import DsaTrackerPage from './pages/DsaTrackerPage';
import AiCodeLabPage from './pages/AiCodeLabPage';
import ProjectsPage from './pages/ProjectsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <UserProvider>
            <DsaProvider>
              <AppWithPlatformContext
                isLogModalOpen={isLogModalOpen}
                setIsLogModalOpen={setIsLogModalOpen}
              />
            </DsaProvider>
          </UserProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

// Protected Route Guard
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoadingAuth } = useUser();

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-100 font-mono">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
            Initializing Devoraq Session...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppWithPlatformContext({ isLogModalOpen, setIsLogModalOpen }) {
  const { isAuthenticated, isLoadingAuth } = useUser();
  const { addAutoSyncedProblems } = useDsa();

  const handleAutoAddProblems = (fetchedProblems) => {
    if (fetchedProblems && fetchedProblems.length > 0) {
      addAutoSyncedProblems(fetchedProblems);
    }
  };

  return (
    <PlatformProvider onAutoAddProblems={handleAutoAddProblems}>
      <BrowserRouter>
        <Routes>
          {/* Public Authentication Route */}
          <Route
            path="/login"
            element={
              isLoadingAuth ? (
                <div className="min-h-screen bg-slate-950 flex items-center justify-center font-mono text-xs text-emerald-400">
                  Loading...
                </div>
              ) : isAuthenticated ? (
                <Navigate to="/overview" replace />
              ) : (
                <LoginPage />
              )
            }
          />

          {/* Onboarding Wizard Route */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Dashboard Layout Routes */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout onOpenLogModal={() => setIsLogModalOpen(true)} />
              </ProtectedRoute>
            }
          >
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/github" element={<GithubAnalyticsPage />} />
            <Route path="/platforms" element={<PlatformsPage />} />
            <Route
              path="/dsa"
              element={
                <DsaTrackerPage
                  isLogModalOpen={isLogModalOpen}
                  setIsLogModalOpen={setIsLogModalOpen}
                />
              }
            />
            <Route path="/code-lab" element={<AiCodeLabPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all redirect */}
          <Route
            path="*"
            element={<Navigate to={isAuthenticated ? "/overview" : "/login"} replace />}
          />
        </Routes>
      </BrowserRouter>
    </PlatformProvider>
  );
}
