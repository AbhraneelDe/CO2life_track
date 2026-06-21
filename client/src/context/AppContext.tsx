import React, { createContext, useContext, useState, useEffect } from 'react';
import { calculateTotalFootprint } from '../utils/calculations';
import type { ProfileInput, CategoryBreakdown } from '../utils/calculations';

interface ActionItem {
  id: number;
  title: string;
  category: string;
  estimated_savings_kg_co2e_year: number;
  effort_score: number;
  description: string;
  status: 'suggested' | 'adopted' | 'dismissed';
}

interface AppContextType {
  profile: ProfileInput | null;
  estimates: CategoryBreakdown | null;
  activeTab: 'onboarding' | 'dashboard' | 'actions' | 'trends' | 'trust';
  onboardingComplete: boolean;
  actions: ActionItem[];
  wins: any[];
  loading: boolean;
  backendError: string | null;
  completeOnboarding: (data: ProfileInput) => Promise<void>;
  updateActionStatus: (actionId: number, status: 'suggested' | 'adopted' | 'dismissed') => Promise<void>;
  submitCheckIn: (questionKey: string, answer: string, profileUpdates: Partial<ProfileInput>) => Promise<void>;
  loadProfileAndEstimates: () => Promise<void>;
  loadActions: () => Promise<void>;
  loadWins: () => Promise<void>;
  loadTrends: () => Promise<any[]>;
  setActiveTab: (tab: 'onboarding' | 'dashboard' | 'actions' | 'trends' | 'trust') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<ProfileInput | null>(null);
  const [estimates, setEstimates] = useState<CategoryBreakdown | null>(null);
  const [activeTab, setActiveTabState] = useState<'onboarding' | 'dashboard' | 'actions' | 'trends' | 'trust'>('onboarding');
  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(false);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [wins, setWins] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Custom setActiveTab to handle scroll resetting and transitions
  const setActiveTab = (tab: 'onboarding' | 'dashboard' | 'actions' | 'trends' | 'trust') => {
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadProfileAndEstimates = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/profile');
      if (!res.ok) throw new Error('Failed to load profile');
      const data = await res.json();
      
      if (data.profile) {
        setProfile(data.profile);
        setOnboardingComplete(true);
        setActiveTabState('dashboard');
        
        // Run frontend calculations to populate state
        const calculated = calculateTotalFootprint(data.profile);
        setEstimates(calculated);
      } else {
        setProfile(null);
        setOnboardingComplete(false);
        setActiveTabState('onboarding');
      }
    } catch (err: any) {
      console.error(err);
      setBackendError('Could not connect to backend server. Operating in local-only fallback mode.');
      // Local fallback configuration
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const loadActions = async () => {
    try {
      const res = await fetch('/api/actions');
      if (res.ok) {
        const data = await res.json();
        setActions(data);
      }
    } catch (err) {
      console.error('Failed to load actions:', err);
    }
  };

  const loadWins = async () => {
    try {
      const res = await fetch('/api/wins');
      if (res.ok) {
        const data = await res.json();
        setWins(data);
      }
    } catch (err) {
      console.error('Failed to load wins:', err);
    }
  };

  const loadTrends = async (): Promise<any[]> => {
    try {
      const res = await fetch('/api/trends');
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error('Failed to load trends:', err);
    }
    return [];
  };

  // Initial load
  useEffect(() => {
    loadProfileAndEstimates();
    loadActions();
    loadWins();
  }, []);

  // Onboarding completion handler
  const completeOnboarding = async (data: ProfileInput) => {
    try {
      setLoading(true);
      // 1. Run local calculations
      const calculated = calculateTotalFootprint(data);
      setEstimates(calculated);
      setProfile(data);
      setOnboardingComplete(true);

      // 2. Format estimates for DB serialization
      const estimatesDb = [
        { category: 'transport', estimated_kg_co2e: calculated.transport.mid, confidence_low: calculated.transport.low, confidence_high: calculated.transport.high },
        { category: 'home', estimated_kg_co2e: calculated.home.mid, confidence_low: calculated.home.low, confidence_high: calculated.home.high },
        { category: 'food', estimated_kg_co2e: calculated.food.mid, confidence_low: calculated.food.low, confidence_high: calculated.food.high },
        { category: 'consumption', estimated_kg_co2e: calculated.consumption.mid, confidence_low: calculated.consumption.low, confidence_high: calculated.consumption.high }
      ];

      // 3. Post to backend
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, estimates: estimatesDb })
      });

      // Reload dependencies
      await loadActions();
      await loadWins();
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Failed to save onboarding data:', err);
      // Local fallback
      setActiveTab('dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Update action status (adopt / dismiss / reset)
  const updateActionStatus = async (actionId: number, status: 'suggested' | 'adopted' | 'dismissed') => {
    try {
      // Optimistic update
      setActions(prev => prev.map(a => a.id === actionId ? { ...a, status } : a));
      
      await fetch(`/api/actions/${actionId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      // Reload wins
      await loadWins();
    } catch (err) {
      console.error('Failed to update action status:', err);
    }
  };

  // Submit micro-checkin and adjust estimates
  const submitCheckIn = async (questionKey: string, answer: string, profileUpdates: Partial<ProfileInput>) => {
    try {
      if (!profile) return;
      setLoading(true);

      const updatedProfile = { ...profile, ...profileUpdates };
      const calculated = calculateTotalFootprint(updatedProfile);

      setProfile(updatedProfile);
      setEstimates(calculated);

      const estimatesDb = [
        { category: 'transport', estimated_kg_co2e: calculated.transport.mid, confidence_low: calculated.transport.low, confidence_high: calculated.transport.high },
        { category: 'home', estimated_kg_co2e: calculated.home.mid, confidence_low: calculated.home.low, confidence_high: calculated.home.high },
        { category: 'food', estimated_kg_co2e: calculated.food.mid, confidence_low: calculated.food.low, confidence_high: calculated.food.high },
        { category: 'consumption', estimated_kg_co2e: calculated.consumption.mid, confidence_low: calculated.consumption.low, confidence_high: calculated.consumption.high }
      ];

      await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_key: questionKey,
          answer,
          profileUpdates,
          estimates: estimatesDb
        })
      });

    } catch (err) {
      console.error('Failed to submit check-in:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{
      profile,
      estimates,
      activeTab,
      onboardingComplete,
      actions,
      wins,
      loading,
      backendError,
      completeOnboarding,
      updateActionStatus,
      submitCheckIn,
      loadProfileAndEstimates,
      loadActions,
      loadWins,
      loadTrends,
      setActiveTab
    }}>
      {children}
    </AppContext.Provider>
  );
};
