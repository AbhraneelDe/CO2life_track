import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { OnboardingWizard } from './components/OnboardingWizard';
import { Dashboard } from './components/Dashboard';
import { ActionsPage } from './components/ActionsPage';
import { TrendsHistory } from './components/TrendsHistory';
import { TrustPage } from './components/TrustPage';
import { Leaf, Sun, Moon, BarChart2, Compass, Shield, Award, Menu, X } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeTab, onboardingComplete, setActiveTab, loading, backendError } = useApp();
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Sync dark mode class with HTML/Body tag
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-sage-50 text-sage-950 dark:bg-sage-950 dark:text-sage-50 transition-colors duration-300">
        <div className="flex flex-col items-center gap-4">
          <Leaf size={48} className="text-brand-600 animate-spin" />
          <span className="text-sm font-semibold tracking-wide text-sage-500 animate-pulse">Calculating balances...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sage-50 text-sage-900 dark:bg-sage-950 dark:text-sage-50 transition-colors duration-300 flex flex-col">
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-sage-950/80 backdrop-blur-md border-b border-sage-100 dark:border-sage-900">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <button 
            onClick={() => setActiveTab(onboardingComplete ? 'dashboard' : 'onboarding')}
            className="flex items-center gap-2 font-sans font-extrabold text-lg text-sage-900 dark:text-white cursor-pointer"
          >
            <Leaf size={22} className="text-brand-600" />
            <span>Carbon Compass</span>
          </button>

          {/* Desktop Nav Links */}
          {onboardingComplete && (
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: 'dashboard' as const, label: 'Dashboard', icon: <Compass size={15} /> },
                { id: 'actions' as const, label: 'Actions', icon: <Award size={15} /> },
                { id: 'trends' as const, label: 'Trends & Wins', icon: <BarChart2 size={15} /> },
                { id: 'trust' as const, label: 'Trust & Factors', icon: <Shield size={15} /> },
              ].map(link => (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === link.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/30 dark:text-brand-400'
                      : 'text-sage-500 hover:text-sage-800 dark:hover:text-sage-200'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </button>
              ))}
            </nav>
          )}

          {/* System Control Settings (Dark mode / Mobile toggle) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-sage-400 hover:text-sage-700 dark:hover:text-sage-200 hover:bg-sage-100 dark:hover:bg-sage-900 rounded-xl transition-all cursor-pointer"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {onboardingComplete && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-sage-400 hover:text-sage-700 dark:hover:text-sage-200 hover:bg-sage-100 dark:hover:bg-sage-900 rounded-xl transition-all cursor-pointer"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {onboardingComplete && mobileMenuOpen && (
          <div className="md:hidden border-t border-sage-100 dark:border-sage-900 bg-white dark:bg-sage-950 animate-fade-in">
            <nav className="p-4 flex flex-col gap-2">
              {[
                { id: 'dashboard' as const, label: 'Dashboard', icon: <Compass size={16} /> },
                { id: 'actions' as const, label: 'Actions', icon: <Award size={16} /> },
                { id: 'trends' as const, label: 'Trends & Wins', icon: <BarChart2 size={16} /> },
                { id: 'trust' as const, label: 'Trust & Factors', icon: <Shield size={16} /> },
              ].map(link => (
                <button
                  key={link.id}
                  onClick={() => {
                    setActiveTab(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl text-sm font-bold text-left w-full transition-all cursor-pointer ${
                    activeTab === link.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/30 dark:text-brand-400'
                      : 'text-sage-500 hover:text-sage-800 dark:hover:text-sage-200'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Backend API Status Banner */}
      {backendError && (
        <div className="bg-amber-500 text-white text-xs py-2 px-4 text-center font-bold dark:bg-amber-600 select-none">
          ⚠️ {backendError}
        </div>
      )}

      {/* Main Container */}
      <main className="flex-grow max-w-6xl mx-auto w-full px-4 py-8">
        {!onboardingComplete ? (
          <OnboardingWizard />
        ) : (
          <>
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'actions' && <ActionsPage />}
            {activeTab === 'trends' && <TrendsHistory />}
            {activeTab === 'trust' && <TrustPage />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-sage-100 dark:border-sage-900 py-6 text-center text-xs text-sage-400 bg-white/50 dark:bg-sage-950/50">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <span>© 2026 Carbon Compass. Individual climate progress.</span>
          <span className="flex items-center gap-1">
            Made with <Leaf size={12} className="text-brand-600" /> for a sustainable future.
          </span>
        </div>
      </footer>

    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
